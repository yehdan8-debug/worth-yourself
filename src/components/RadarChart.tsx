import { View } from 'react-native';
import Svg, { Polygon, Text as SvgText, Line, Circle } from 'react-native-svg';
import type { CategoryScores } from '@/types';

const SIZE = 220;
const CENTER = SIZE / 2;
const RADIUS = 80;
const LABELS = ['Health', 'Education', 'Finance', 'Lifestyle', 'Social'];
const LABEL_OFFSET = 16;

function polarToCartesian(angle: number, r: number) {
  const rad = (angle - 90) * (Math.PI / 180);
  return { x: CENTER + r * Math.cos(rad), y: CENTER + r * Math.sin(rad) };
}

interface Props {
  scores: CategoryScores;
}

export function RadarChart({ scores }: Props) {
  const values = [scores.health, scores.education, scores.finance, scores.lifestyle, scores.social];
  const count = values.length;
  const angleStep = 360 / count;

  const spiderPoints = values
    .map((v, i) => {
      const pt = polarToCartesian(i * angleStep, (v / 100) * RADIUS);
      return `${pt.x},${pt.y}`;
    })
    .join(' ');

  const rings = [0.25, 0.5, 0.75, 1].map((scale) =>
    Array.from({ length: count }, (_, i) => {
      const pt = polarToCartesian(i * angleStep, scale * RADIUS);
      return `${pt.x},${pt.y}`;
    }).join(' ')
  );

  return (
    <View style={{ alignItems: 'center' }}>
      <Svg width={SIZE} height={SIZE}>
        {/* Grid rings */}
        {rings.map((pts, i) => (
          <Polygon key={i} points={pts} fill="none" stroke="#ffffff15" strokeWidth={1} />
        ))}
        {/* Spokes */}
        {Array.from({ length: count }, (_, i) => {
          const end = polarToCartesian(i * angleStep, RADIUS);
          return (
            <Line key={i} x1={CENTER} y1={CENTER} x2={end.x} y2={end.y} stroke="#ffffff15" strokeWidth={1} />
          );
        })}
        {/* Data polygon */}
        <Polygon points={spiderPoints} fill="#6C47FF40" stroke="#6C47FF" strokeWidth={2} />
        {/* Data dots */}
        {values.map((v, i) => {
          const pt = polarToCartesian(i * angleStep, (v / 100) * RADIUS);
          return <Circle key={i} cx={pt.x} cy={pt.y} r={4} fill="#6C47FF" />;
        })}
        {/* Labels */}
        {LABELS.map((label, i) => {
          const pt = polarToCartesian(i * angleStep, RADIUS + LABEL_OFFSET);
          return (
            <SvgText
              key={i}
              x={pt.x}
              y={pt.y}
              fill="#8B8FA8"
              fontSize={10}
              textAnchor="middle"
              alignmentBaseline="middle"
            >
              {label}
            </SvgText>
          );
        })}
      </Svg>
    </View>
  );
}
