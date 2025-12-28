import React from 'react';
import {
  Radar,
  RadarChart as RechartsRadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from 'recharts';
import { WoodScores, Dimension } from '../types';

interface Props {
  data: WoodScores;
  compareData?: WoodScores;
  title?: string;
  size?: number;
}

const RadarChart: React.FC<Props> = ({ data, compareData, title, size = 300 }) => {
  // Map raw data (approx -3 to +3) to positive values (0 to 6) for charting purposes
  // Actual values are displayed in text, this is just for the shape
  const shiftVal = (val: number) => Math.max(0, val + 3);

  const chartData = [
    { subject: Dimension.RICHNESS, A: shiftVal(data[Dimension.RICHNESS]), B: compareData ? shiftVal(compareData[Dimension.RICHNESS]) : 0 },
    { subject: Dimension.GORGEOUSNESS, A: shiftVal(data[Dimension.GORGEOUSNESS]), B: compareData ? shiftVal(compareData[Dimension.GORGEOUSNESS]) : 0 },
    { subject: Dimension.DYNAMISM, A: shiftVal(data[Dimension.DYNAMISM]), B: compareData ? shiftVal(compareData[Dimension.DYNAMISM]) : 0 },
    { subject: Dimension.INTENSITY, A: shiftVal(data[Dimension.INTENSITY]), B: compareData ? shiftVal(compareData[Dimension.INTENSITY]) : 0 },
    { subject: Dimension.PREFERENCE, A: shiftVal(data[Dimension.PREFERENCE]), B: compareData ? shiftVal(compareData[Dimension.PREFERENCE]) : 0 },
  ];

  return (
    <div className="flex flex-col items-center">
      {title && <h4 className="text-sm font-medium mb-2 text-gray-400 uppercase tracking-widest">{title}</h4>}
      <div style={{ width: '100%', height: size }}>
        <ResponsiveContainer>
          <RechartsRadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
            <PolarGrid stroke="#333" />
            <PolarAngleAxis 
              dataKey="subject" 
              tick={{ fill: '#999', fontSize: 10 }} 
            />
            {/* Domain is now 0 to 6 to represent -3 to +3 */}
            <PolarRadiusAxis angle={30} domain={[0, 6]} tick={false} axisLine={false} />
            <Radar
              name="Current"
              dataKey="A"
              stroke="#d4af37"
              fill="#d4af37"
              fillOpacity={0.6}
            />
            {compareData && (
              <Radar
                name="Target"
                dataKey="B"
                stroke="#64748b"
                fill="#64748b"
                fillOpacity={0.4}
              />
            )}
          </RechartsRadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default RadarChart;