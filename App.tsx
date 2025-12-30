import React, { useState, useEffect, useCallback } from 'react';
import { Layers, Search, Cpu, Camera, ChevronRight, CheckCircle2, Sliders, Play, Info, Sparkles, Upload, X } from 'lucide-react';
import { AppStage, WoodSample, WoodScores, Dimension, MatchingResult } from './types';
import { WOOD_SAMPLES, FURNITURE_STYLES } from './constants';
import RadarChart from './components/RadarChart';
import { predictStyleVector, generateRenderPrompt, generateFinalRender } from './services/geminiService';

const App: React.FC = () => {
  const [stage, setStage] = useState<AppStage>("PIPELINE");
  const [selectedWood, setSelectedWood] = useState<WoodSample>(WOOD_SAMPLES[0]);
  const [currentAngleIndex, setCurrentAngleIndex] = useState(9); // Default 90 degrees
  const [customImage, setCustomImage] = useState<string | null>(null);
  
  // Matching Stage State
  const [userInput, setUserInput] = useState("");
  const [furnitureReferenceImage, setFurnitureReferenceImage] = useState<string | null>(null);
  const [isMatching, setIsMatching] = useState(false);
  const [matchResult, setMatchResult] = useState<MatchingResult | null>(null);

  // Rendering Stage State
  const [isRendering, setIsRendering] = useState(false);
  const [renderStatus, setRenderStatus] = useState("");
  const [finalImage, setFinalImage] = useState<string | null>(null);

  const currentAngleData = selectedWood.angles[currentAngleIndex];

  // Logic to find best match in database
  const performMatching = async (description: string) => {
    setIsMatching(true);
    
    // Extract base64 data if image exists
    const imageBase64 = furnitureReferenceImage ? furnitureReferenceImage.split(',')[1] : undefined;
    
    const targetVector = await predictStyleVector(description || "Modern New Chinese Chair", imageBase64);
    
    let bestMatch: MatchingResult | null = null;
    let minDistance = Infinity;

    WOOD_SAMPLES.forEach(wood => {
      wood.angles.forEach(angleData => {
        // Euclidean distance
        const distance = Math.sqrt(
          Math.pow(angleData.scores[Dimension.RICHNESS] - targetVector[Dimension.RICHNESS], 2) +
          Math.pow(angleData.scores[Dimension.GORGEOUSNESS] - targetVector[Dimension.GORGEOUSNESS], 2) +
          Math.pow(angleData.scores[Dimension.DYNAMISM] - targetVector[Dimension.DYNAMISM], 2) +
          Math.pow(angleData.scores[Dimension.INTENSITY] - targetVector[Dimension.INTENSITY], 2) +
          Math.pow(angleData.scores[Dimension.PREFERENCE] - targetVector[Dimension.PREFERENCE], 2)
        );

        if (distance < minDistance) {
          minDistance = distance;
          bestMatch = {
            wood,
            bestAngle: angleData.angle,
            distance,
            targetVector
          };
        }
      });
    });

    setMatchResult(bestMatch);
    setIsMatching(false);
  };

  const startRendering = async () => {
    if (!matchResult) return;
    setIsRendering(true);
    setRenderStatus("Constructing texture-mapping prompts...");
    
    // Determine the source for the wood texture
    // If a custom image was uploaded in Stage 1, use it.
    // Otherwise, use the matched wood sample's image at the best angle.
    const textureSource = customImage 
      ? customImage 
      : (matchResult.wood.angles.find(a => a.angle === matchResult.bestAngle)?.thumbnailUrl || matchResult.wood.angles[0].thumbnailUrl);

    const woodName = customImage ? "Custom Wood Sample" : matchResult.wood.name;
    const prompt = await generateRenderPrompt(woodName, matchResult.bestAngle, userInput || "Luxury Furniture in a minimalist studio");
    
    setRenderStatus("Mapping wood texture to geometry...");
    await new Promise(r => setTimeout(r, 1500));
    
    if (furnitureReferenceImage) {
      setRenderStatus("Synthesizing wood texture with furniture geometry in described scene...");
    } else {
      setRenderStatus("Synthesizing final image with texture input...");
    }
    
    // Pass the texture source AND the furniture reference image (if available) to the generation function
    const image = await generateFinalRender(prompt, textureSource, furnitureReferenceImage);
    
    setFinalImage(image);
    setIsRendering(false);
    setStage("RENDERING");
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setCustomImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFurnitureImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setFurnitureReferenceImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Helper for image fallback
  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.src = "https://placehold.co/600x400/1a1a1a/d4af37?text=Image+Not+Found";
  };

  // Helper to map -3 to 3 score to percentage 0 to 100 for display bars
  const calculateBarPercentage = (val: number) => {
     // Map -3 to 3 -> 0% to 100%
     return Math.min(100, Math.max(0, ((val + 3) / 6) * 100));
  };

  return (
    <div className="min-h-screen bg-[#0f1012] text-slate-200">
      {/* Navbar */}
      <nav className="border-b border-white/5 bg-black/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-amber-700 rounded-lg flex items-center justify-center shadow-lg shadow-amber-900/20">
              <Layers className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight gold-text">LumiWood AI</h1>
              <p className="text-[10px] uppercase tracking-widest text-gray-500 font-medium">Nanmu Intelligent Design System</p>
            </div>
          </div>
          
          <div className="flex items-center gap-1 bg-white/5 p-1 rounded-full border border-white/10">
            <button 
              onClick={() => setStage("PIPELINE")}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${stage === "PIPELINE" ? 'bg-amber-600 text-white shadow-md' : 'text-gray-400 hover:text-white'}`}
            >
              1. Data Assets
            </button>
            <button 
              onClick={() => setStage("MATCHING")}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${stage === "MATCHING" ? 'bg-amber-600 text-white shadow-md' : 'text-gray-400 hover:text-white'}`}
            >
              2. Intelligent Matching
            </button>
            <button 
              disabled={!finalImage}
              onClick={() => setStage("RENDERING")}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${stage === "RENDERING" ? 'bg-amber-600 text-white shadow-md' : 'text-gray-400 hover:text-white disabled:opacity-30'}`}
            >
              3. Generative Rendering
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6">
        {stage === "PIPELINE" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="glass-morphism rounded-2xl p-6 overflow-hidden relative">
                <div className="absolute top-4 right-4 flex items-center gap-2 bg-amber-500/20 px-3 py-1 rounded-full border border-amber-500/30 z-10">
                  <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                  <span className="text-[10px] font-bold text-amber-200 uppercase tracking-tighter">Real-time Capture</span>
                </div>
                
                <h2 className="serif text-2xl mb-6">Physical Wood Analysis</h2>
                <div className="aspect-[16/9] bg-black rounded-xl overflow-hidden relative group">
                  <img 
                    src={customImage || currentAngleData.thumbnailUrl} 
                    alt="Wood Preview"
                    onError={handleImageError} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                  
                  <div className="absolute bottom-6 left-6 right-6">
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-amber-400 text-xs font-mono mb-1">LIGHTING ANGLE: {currentAngleData.angle}°</p>
                        <h3 className="text-xl font-bold text-white">
                          {customImage ? "Custom Sample Upload" : selectedWood.name}
                        </h3>
                      </div>
                      <label className="bg-white/10 backdrop-blur-md p-2 rounded-lg border border-white/20 cursor-pointer hover:bg-white/20 hover:border-amber-500/50 transition-all group/upload relative pointer-events-auto">
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="hidden" 
                          onChange={handleFileUpload}
                        />
                        <Camera className="w-5 h-5 text-white group-hover/upload:text-amber-400 transition-colors" />
                        <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black/80 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover/upload:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                          Upload Custom Image
                        </span>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="mt-8 space-y-4">
                  <div className="flex justify-between items-center px-1">
                    <span className="text-xs font-medium text-gray-400">GONIOPHOTOMETRIC ANGLE CONTROL (0° - 180°)</span>
                    <span className="text-sm font-mono text-amber-500">{currentAngleData.angle}°</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="18" 
                    step="1"
                    value={currentAngleIndex}
                    onChange={(e) => setCurrentAngleIndex(parseInt(e.target.value))}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  />
                  <div className="flex justify-between text-[10px] text-gray-600 font-mono">
                    <span>TOP LIGHT</span>
                    <span>FRONTAL</span>
                    <span>GRAZING LIGHT</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="glass-morphism rounded-2xl p-6">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-4 flex items-center gap-2">
                    <Info className="w-4 h-4" /> Material Metadata
                  </h3>
                  <dl className="space-y-4">
                    <div className="flex justify-between border-b border-white/5 pb-2">
                      <dt className="text-xs text-gray-500">ID</dt>
                      <dd className="text-xs font-mono">{customImage ? "CUSTOM" : selectedWood.id}</dd>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-2">
                      <dt className="text-xs text-gray-500">Species</dt>
                      <dd className="text-xs">{customImage ? "Unknown / Uploaded" : selectedWood.type}</dd>
                    </div>
                    {/* Updated indicators to use 5-dimensional data */}
                    <div className="flex justify-between border-b border-white/5 pb-2">
                      <dt className="text-xs text-gray-500">{Dimension.DYNAMISM}</dt>
                      <dd className="text-xs">{currentAngleData.scores[Dimension.DYNAMISM].toFixed(1)}</dd>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-2">
                      <dt className="text-xs text-gray-500">{Dimension.PREFERENCE}</dt>
                      <dd className="text-xs text-amber-500">{currentAngleData.scores[Dimension.PREFERENCE].toFixed(1)}</dd>
                    </div>
                  </dl>
                </div>
                <div className="glass-morphism rounded-2xl p-6 flex items-center justify-center">
                   <div className="text-center">
                     <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Sliders className="text-amber-500 w-6 h-6" />
                     </div>
                     <p className="text-xs text-gray-400">Adjust the angle to see how the 5-dimensional image scores react to lighting change.</p>
                   </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="glass-morphism rounded-2xl p-6">
                <h3 className="serif text-xl mb-4">Image Metrics (ResNet-152)</h3>
                <RadarChart data={currentAngleData.scores} title="Multi-dimensional Evaluation" />
                
                <div className="mt-6 space-y-3">
                   {Object.entries(currentAngleData.scores).map(([key, val]) => (
                     <div key={key} className="space-y-1">
                       <div className="flex justify-between text-[10px] uppercase font-bold tracking-tighter">
                         <span className="text-gray-400">{key}</span>
                         <span className="text-amber-500">{(val as number).toFixed(2)}</span>
                       </div>
                       <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden flex items-center">
                          {/* We center the bar if it was 0, but here we just map -3 to 0 and +3 to 100 for simplicity in progress bar view */}
                         <div className="h-full bg-amber-500" style={{ width: `${calculateBarPercentage(val as number)}%` }} />
                       </div>
                     </div>
                   ))}
                </div>
              </div>

              <div className="glass-morphism rounded-2xl p-6">
                <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-4">Sample Selection</h3>
                <div className="space-y-3">
                  {WOOD_SAMPLES.map(wood => (
                    <button
                      key={wood.id}
                      onClick={() => {
                        setSelectedWood(wood);
                        setCustomImage(null);
                      }}
                      className={`w-full p-3 rounded-xl border flex items-center gap-3 transition-all ${selectedWood.id === wood.id && !customImage ? 'bg-amber-600/20 border-amber-600/50' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
                    >
                      <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0">
                        <img 
                          src={wood.angles[9].thumbnailUrl} 
                          onError={handleImageError}
                          alt={wood.name} 
                          className="w-full h-full object-cover" 
                        />
                      </div>
                      <div className="text-left overflow-hidden">
                        <p className={`text-xs font-bold truncate ${selectedWood.id === wood.id && !customImage ? 'text-amber-400' : 'text-gray-300'}`}>{wood.name}</p>
                        <p className="text-[10px] text-gray-500">{wood.type}</p>
                      </div>
                      {selectedWood.id === wood.id && !customImage && <CheckCircle2 className="w-4 h-4 text-amber-500 ml-auto flex-shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {stage === "MATCHING" && (
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="text-center space-y-4">
              <h2 className="serif text-4xl gold-text">Intelligent Matching Engine</h2>
              <p className="text-gray-400">Describe your design intent or upload a model to find the optimal wood and lighting configuration.</p>
            </div>

            <div className="glass-morphism rounded-3xl p-8 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                {FURNITURE_STYLES.map(style => (
                  <button
                    key={style.name}
                    onClick={() => setUserInput(style.name)}
                    className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-white/10 hover:border-amber-500/50 text-left transition-all"
                  >
                    <img
                      src={style.image}
                      alt={style.name}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      onError={(e) => e.currentTarget.src = "https://placehold.co/600x400/1a1a1a/d4af37?text=" + style.name}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <p className="font-bold text-white mb-1 group-hover:text-amber-400 transition-colors">{style.name}</p>
                      <p className="text-[10px] text-gray-300 line-clamp-2 opacity-80">{style.description}</p>
                    </div>
                    {userInput === style.name && (
                      <div className="absolute top-3 right-3 bg-amber-500 rounded-full p-1">
                        <CheckCircle2 className="w-4 h-4 text-white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>

              <div className="relative">
                <textarea
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder="Describe your design intent and BACKGROUND SCENE (e.g. 'A coffee table in a sunlit modern living room...')"
                  className="w-full bg-black/40 border border-white/10 rounded-2xl p-6 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none h-32 transition-all pb-16"
                />
                
                <div className="absolute bottom-4 left-4 flex items-center gap-2">
                   <label className="p-2 bg-white/10 hover:bg-white/20 rounded-lg cursor-pointer transition-colors border border-white/10 group relative" title="Upload Reference Image">
                      <input type="file" accept="image/*" className="hidden" onChange={handleFurnitureImageUpload} />
                      <Upload className="w-5 h-5 text-gray-400 group-hover:text-amber-500 transition-colors" />
                   </label>
                   {furnitureReferenceImage && (
                      <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-amber-500/50 group/image">
                          <img src={furnitureReferenceImage} className="w-full h-full object-cover" alt="Uploaded Reference" />
                          <button 
                             onClick={() => setFurnitureReferenceImage(null)}
                             className="absolute inset-0 bg-black/60 opacity-0 group-hover/image:opacity-100 flex items-center justify-center transition-opacity"
                          >
                             <X className="w-4 h-4 text-white" />
                          </button>
                      </div>
                   )}
                </div>

                <button
                  disabled={isMatching}
                  onClick={() => performMatching(userInput)}
                  className="absolute bottom-4 right-4 bg-amber-600 hover:bg-amber-500 disabled:bg-gray-700 text-white px-6 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-lg shadow-amber-900/40"
                >
                  {isMatching ? <Cpu className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  {isMatching ? "Calculating Solution..." : "Find Optimal Match"}
                </button>
              </div>
            </div>

            {matchResult && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="glass-morphism rounded-3xl p-8 flex flex-col items-center">
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                       <CheckCircle2 className="text-green-500 w-5 h-5" /> Target Vector Match
                    </h3>
                    <RadarChart data={matchResult.wood.angles.find(a => a.angle === matchResult.bestAngle)!.scores} compareData={matchResult.targetVector} size={350} />
                    <div className="flex gap-4 mt-4">
                       <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded bg-amber-500" />
                          <span className="text-xs text-gray-400">Optimal Sample</span>
                       </div>
                       <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded bg-slate-500" />
                          <span className="text-xs text-gray-400">Design Target</span>
                       </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="glass-morphism rounded-3xl p-8">
                      <p className="text-xs font-bold text-amber-500 mb-2 uppercase tracking-widest">Recommended Material</p>
                      <h3 className="serif text-3xl mb-4">{matchResult.wood.name}</h3>
                      <div className="flex items-center gap-6 p-4 bg-white/5 rounded-2xl border border-white/10">
                        <div className="text-center px-4">
                          <p className="text-[10px] text-gray-500 uppercase">Best Angle</p>
                          <p className="text-2xl font-bold text-white">{matchResult.bestAngle}°</p>
                        </div>
                        <div className="h-10 w-[1px] bg-white/10" />
                        <div className="text-center px-4">
                          <p className="text-[10px] text-gray-500 uppercase">Match Confidence</p>
                          {/* Normalized distance approx 0-6 range now, so we adjust confidence calc */}
                          <p className="text-2xl font-bold text-white">{Math.max(0, 100 - matchResult.distance * 15).toFixed(1)}%</p>
                        </div>
                      </div>
                      
                      <div className="mt-8 space-y-4">
                         <div className="flex items-center gap-2 text-sm text-gray-300">
                           <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                           Optimal light-shadow contrast achieved at {matchResult.bestAngle}°.
                         </div>
                         <div className="flex items-center gap-2 text-sm text-gray-300">
                           <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                           Golden silk threads exhibit maximum chatoyancy.
                         </div>
                      </div>

                      <button 
                        onClick={startRendering}
                        className="w-full mt-8 bg-gradient-to-r from-amber-600 to-amber-800 hover:from-amber-500 hover:to-amber-700 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all shadow-xl shadow-amber-900/20"
                      >
                        <Sparkles className="w-5 h-5" />
                        {furnitureReferenceImage ? "Synthesize Texture & Shape" : "Start Generative Rendering"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {stage === "RENDERING" && (
          <div className="space-y-12 animate-in fade-in duration-1000">
            <div className="text-center max-w-2xl mx-auto space-y-4">
              <h2 className="serif text-4xl gold-text">Final Generative Visualization</h2>
              <p className="text-gray-400">Based on the {matchResult?.wood.name} material data and {matchResult?.bestAngle}° lighting parameters, AI has generated a hyper-realistic preview.</p>
            </div>

            <div className="relative group max-w-5xl mx-auto">
              <div className="absolute -inset-1 bg-gradient-to-r from-amber-500 to-amber-900 rounded-[2.5rem] blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
              <div className="relative glass-morphism rounded-[2.5rem] p-4 bg-black/60 overflow-hidden">
                {isRendering ? (
                   <div className="aspect-[16/9] w-full flex flex-col items-center justify-center space-y-6">
                      <div className="relative">
                        <div className="w-24 h-24 border-4 border-amber-500/10 border-t-amber-500 rounded-full animate-spin" />
                        <Sparkles className="absolute inset-0 m-auto text-amber-500 w-8 h-8 animate-pulse" />
                      </div>
                      <div className="text-center">
                        <p className="text-xl serif text-white mb-2">{renderStatus}</p>
                        <p className="text-xs text-gray-500 tracking-widest uppercase">Initializing Diffusion Process</p>
                      </div>
                   </div>
                ) : (
                  <div className="space-y-6">
                    <img 
                      src={finalImage || "https://picsum.photos/1200/675"} 
                      alt="Final Render" 
                      onError={handleImageError}
                      className="w-full aspect-[16/9] object-cover rounded-[1.5rem]" 
                    />
                    <div className="flex flex-col md:flex-row gap-6 p-4">
                      <div className="flex-1 space-y-2">
                        <h4 className="text-xs font-bold text-amber-500 uppercase tracking-widest">Scene Parameters</h4>
                        <div className="flex flex-wrap gap-2">
                          <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-[10px] text-gray-400">MATERIAL: {matchResult?.wood.name}</span>
                          <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-[10px] text-gray-400">LIGHTING: {matchResult?.bestAngle}° INCLINATION</span>
                          <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-[10px] text-gray-400">STYLE: {userInput || "New Chinese"}</span>
                          <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-[10px] text-gray-400">RENDERER: Nano Banana (Img2Img)</span>
                        </div>
                      </div>
                      <div className="flex gap-4">
                        <button className="bg-white/5 hover:bg-white/10 border border-white/10 px-6 py-2 rounded-xl text-sm font-medium transition-all">Save Asset</button>
                        <button className="bg-amber-600 hover:bg-amber-500 text-white px-8 py-2 rounded-xl text-sm font-bold transition-all">Export Design Specs</button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {!isRendering && (
               <div className="max-w-2xl mx-auto glass-morphism rounded-2xl p-6 text-center">
                  <h4 className="text-sm font-bold text-white mb-4">How satisfied are you with this matching result?</h4>
                  <div className="flex justify-center gap-4">
                     {[1,2,3,4,5].map(star => (
                       <button key={star} className="w-10 h-10 rounded-full bg-white/5 hover:bg-amber-500/20 border border-white/10 flex items-center justify-center text-lg transition-all">
                         {star === 5 ? "✨" : "⭐"}
                       </button>
                     ))}
                  </div>
                  <p className="mt-4 text-[10px] text-gray-500 uppercase tracking-widest">Your feedback improves the ResNet-152 image prediction engine.</p>
               </div>
            )}
          </div>
        )}
      </main>

      {/* Persistent Controls for Stage 1 */}
      {stage === "PIPELINE" && (
        <div className="fixed bottom-8 right-8 z-50">
          <button 
            onClick={() => setStage("MATCHING")}
            className="group bg-amber-600 hover:bg-amber-500 text-white pl-6 pr-4 py-4 rounded-full font-bold flex items-center gap-3 transition-all shadow-2xl shadow-amber-900/40"
          >
            Go to Intelligent Matching
            <div className="w-10 h-10 bg-black/20 rounded-full flex items-center justify-center group-hover:translate-x-1 transition-transform">
              <ChevronRight className="w-6 h-6" />
            </div>
          </button>
        </div>
      )}
    </div>
  );
};

export default App;