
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
  const chartData = [
    { subject: 'Richness', A: data[Dimension.RICHNESS], B: compareData?.[Dimension.RICHNESS] || 0 },
    { subject: 'Gorgeous', A: data[Dimension.GORGEOUSNESS], B: compareData?.[Dimension.GORGEOUSNESS] || 0 },
    { subject: 'Dynamism', A: data[Dimension.DYNAMISM], B: compareData?.[Dimension.DYNAMISM] || 0 },
    { subject: 'Intensity', A: data[Dimension.INTENSITY], B: compareData?.[Dimension.INTENSITY] || 0 },
    { subject: 'Preference', A: data[Dimension.PREFERENCE], B: compareData?.[Dimension.PREFERENCE] || 0 },
  ];

  return (
    <div className="flex flex-col items-center">
      {title && <h4 className="text-sm font-medium mb-2 text-gray-400 uppercase tracking-widest">{title}</h4>}
      <div style={{ width: '100%', height: size }}>
        <ResponsiveContainer>
          <RechartsRadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
            <PolarGrid stroke="#333" />
            <PolarAngleAxis dataKey="subject" tick={{ fill: '#999', fontSize: 10 }} />
            <PolarRadiusAxis angle={30} domain={[0, 10]} tick={false} axisLine={false} />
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
