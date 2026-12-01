'use client';

import React from 'react';

export const FREQUENCIES = [250, 500, 1000, 2000, 4000, 8000] as const;
export type Frequency = typeof FREQUENCIES[number];

export const ALL_FREQUENCIES = [250, 500, 750, 1000, 1500, 2000, 3000, 4000, 6000, 8000] as const;

export const DB_LEVELS = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120] as const;

export interface EarThresholds {
  hz250?: string;
  hz500?: string;
  hz750?: string;
  hz1000?: string;
  hz1500?: string;
  hz2000?: string;
  hz3000?: string;
  hz4000?: string;
  hz6000?: string;
  hz8000?: string;
}

interface AudiogramChartProps {
  ear: 'right' | 'left';
  acData: EarThresholds;
  bcData?: EarThresholds;
  onPointClick?: (freq: Frequency, db: number) => void;
  isReadOnly?: boolean;
  className?: string;
}

export const AudiogramChart: React.FC<AudiogramChartProps> = ({
  ear,
  acData = {},
  bcData = {},
  onPointClick,
  isReadOnly = false,
  className = '',
}) => {
  const isRight = ear === 'right';
  const color = isRight ? '#dc2626' : '#2563eb'; // Red for Right (R), Blue for Left (L)
  const earLabel = isRight ? 'RIGHT' : 'LEFT';

  // Coordinate mapping for SVG (matching exact proportions in 65.JPG)
  const width = 320;
  const height = 440;
  const topHeaderH = 26;
  const leftColW = 28;
  const bottomH = 26;

  const plotW = width - leftColW;
  const plotH = height - topHeaderH - bottomH;

  // 6 main frequency columns + 1 margin column at end = 7 columns
  const colWidth = 43; // 43 * 6 = 258, margin = 292 - 258 = 34
  const colCenters: Record<Frequency, number> = {
    250: leftColW + colWidth * 0.5,
    500: leftColW + colWidth * 1.5,
    1000: leftColW + colWidth * 2.5,
    2000: leftColW + colWidth * 3.5,
    4000: leftColW + colWidth * 4.5,
    8000: leftColW + colWidth * 5.5,
  };

  const getX = (freq: Frequency): number => {
    return colCenters[freq] ?? leftColW;
  };

  const getY = (db: number): number => {
    // 0 dB at top (y = topHeaderH), 120 dB at bottom (y = topHeaderH + plotH)
    const clamped = Math.max(0, Math.min(120, db));
    return topHeaderH + (clamped / 120) * plotH;
  };

  const parseVal = (v?: string): number | null => {
    if (v === undefined || v === null || v === '') return null;
    const num = parseFloat(v);
    return isNaN(num) ? null : num;
  };

  // Build points for AC
  const acPoints: { freq: Frequency; x: number; y: number; val: number }[] = [];
  FREQUENCIES.forEach(freq => {
    const key = `hz${freq}` as keyof EarThresholds;
    const val = parseVal(acData[key]);
    if (val !== null) {
      acPoints.push({
        freq,
        x: getX(freq),
        y: getY(val),
        val,
      });
    }
  });

  // Build points for BC
  const bcPoints: { freq: Frequency; x: number; y: number; val: number }[] = [];
  FREQUENCIES.forEach(freq => {
    const key = `hz${freq}` as keyof EarThresholds;
    const val = parseVal(bcData[key]);
    if (val !== null) {
      bcPoints.push({
        freq,
        x: getX(freq),
        y: getY(val),
        val,
      });
    }
  });

  const acLinePath = acPoints.map(p => `${p.x},${p.y}`).join(' ');
  const bcLinePath = bcPoints.map(p => `${p.x},${p.y}`).join(' ');

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (isReadOnly || !onPointClick) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * width;
    const clickY = ((e.clientY - rect.top) / rect.height) * height;

    if (clickY < topHeaderH || clickY > topHeaderH + plotH || clickX < leftColW) return;

    // Find closest frequency
    let closestFreq: Frequency = 250;
    let minXDiff = 9999;
    FREQUENCIES.forEach(f => {
      const diff = Math.abs(getX(f) - clickX);
      if (diff < minXDiff) {
        minXDiff = diff;
        closestFreq = f;
      }
    });

    // Find closest dB (round to nearest 5 dB)
    const rawDb = ((clickY - topHeaderH) / plotH) * 120;
    const roundedDb = Math.round(rawDb / 5) * 5;
    const clampedDb = Math.max(0, Math.min(120, roundedDb));

    onPointClick(closestFreq, clampedDb);
  };

  return (
    <div className={`flex flex-col items-center select-none ${className}`}>
      {/* Title above chart (bold uppercase RIGHT or LEFT) */}
      <div className="w-full text-center font-bold text-[10.5pt] tracking-widest text-black mb-1 font-sans">
        {earLabel}
      </div>

      {/* Audiogram SVG Chart */}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto bg-white border border-black"
        style={{ aspectRatio: `${width} / ${height}` }}
        onClick={handleSvgClick}
      >
        {/* TOP HEADER ROW */}
        {/* Horizontal top border is the SVG box border */}
        <line x1={0} y1={topHeaderH} x2={width} y2={topHeaderH} stroke="#000000" strokeWidth="1.2" />

        {/* Vertical divider after left dB column */}
        <line x1={leftColW} y1={0} x2={leftColW} y2={height} stroke="#000000" strokeWidth="1.2" />

        {/* Frequency Column Headers (250, 500, 1000, 2000, 4000, 8000) */}
        {FREQUENCIES.map((freq, idx) => {
          const colX = leftColW + idx * colWidth;
          const nextColX = colX + colWidth;
          return (
            <g key={`col-header-${freq}`}>
              {/* Vertical line between header boxes */}
              <line x1={nextColX} y1={0} x2={nextColX} y2={topHeaderH + plotH} stroke="#000000" strokeWidth="0.8" />
              {/* Frequency text centered in header cell */}
              <text
                x={colX + colWidth / 2}
                y={topHeaderH / 2 + 4}
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="bold"
                fill="#000000"
                fontFamily="sans-serif"
              >
                {freq}
              </text>
            </g>
          );
        })}

        {/* Right margin column divider */}
        <line x1={width} y1={0} x2={width} y2={height} stroke="#000000" strokeWidth="1.2" />

        {/* Intermediate vertical grid lines within each column */}
        {FREQUENCIES.map(freq => {
          const x = getX(freq);
          return (
            <line
              key={`vert-mid-${freq}`}
              x1={x}
              y1={topHeaderH}
              x2={x}
              y2={topHeaderH + plotH}
              stroke="#666666"
              strokeWidth="0.5"
            />
          );
        })}

        {/* Extra intermediate vertical lines for inter-octaves (750, 1500, 3000, 6000) */}
        {[
          (getX(500) + getX(1000)) / 2,
          (getX(1000) + getX(2000)) / 2,
          (getX(2000) + getX(4000)) / 2,
          (getX(4000) + getX(8000)) / 2,
        ].map((lineX, i) => (
          <line
            key={`vert-inter-${i}`}
            x1={lineX}
            y1={topHeaderH}
            x2={lineX}
            y2={topHeaderH + plotH}
            stroke="#999999"
            strokeWidth="0.4"
            strokeDasharray="2,2"
          />
        ))}

        {/* HORIZONTAL dB ROWS (0, 10, 20, 30, ... 120) */}
        {DB_LEVELS.map(db => {
          const y = getY(db);
          return (
            <g key={`db-row-${db}`}>
              {/* Horizontal line across entire grid */}
              <line
                x1={0}
                y1={y}
                x2={width}
                y2={y}
                stroke="#000000"
                strokeWidth={db === 0 || db === 120 ? '1' : '0.6'}
              />
              {/* dB Label in Left Column */}
              <text
                x={leftColW / 2}
                y={y + 3.2}
                textAnchor="middle"
                fontSize="8"
                fontWeight={db === 0 ? 'bold' : 'normal'}
                fill="#000000"
                fontFamily="sans-serif"
              >
                {db}
              </text>
            </g>
          );
        })}

        {/* BOTTOM ROW (y = topHeaderH + plotH to height) */}
        <line
          x1={0}
          y1={topHeaderH + plotH}
          x2={width}
          y2={topHeaderH + plotH}
          stroke="#000000"
          strokeWidth="1.2"
        />

        {/* 'dB' label in bottom-left cell */}
        <text
          x={leftColW / 2}
          y={topHeaderH + plotH + bottomH / 2 + 3.5}
          textAnchor="middle"
          fontSize="8.5"
          fontWeight="bold"
          fill="#000000"
          fontFamily="sans-serif"
        >
          dB
        </text>

        {/* 'FREQUENCY IN Hz' centered across bottom row */}
        <text
          x={leftColW + plotW / 2}
          y={topHeaderH + plotH + bottomH / 2 + 3.5}
          textAnchor="middle"
          fontSize="8"
          fontWeight="bold"
          fill="#000000"
          fontFamily="sans-serif"
          letterSpacing="0.8"
        >
          FREQUENCY IN Hz
        </text>

        {/* PLOTTED TEST DATA: Lines and Symbols (Red for Right, Blue for Left) */}

        {/* Air Conduction (AC) Continuous Line */}
        {acPoints.length > 1 && (
          <polyline
            fill="none"
            stroke={color}
            strokeWidth="2.2"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={acLinePath}
          />
        )}

        {/* Bone Conduction (BC) Dashed Line */}
        {bcPoints.length > 1 && (
          <polyline
            fill="none"
            stroke={color}
            strokeWidth="1.6"
            strokeDasharray="4,3"
            strokeLinejoin="round"
            points={bcLinePath}
          />
        )}

        {/* Bone Conduction Symbols */}
        {bcPoints.map(p => (
          <g key={`bc-sym-${p.freq}-${p.val}`} transform={`translate(${p.x}, ${p.y})`}>
            {isRight ? (
              // Right BC symbol: < (Red)
              <path
                d="M 4 -5 L -2 0 L 4 5"
                fill="none"
                stroke={color}
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : (
              // Left BC symbol: > (Blue)
              <path
                d="M -4 -5 L 2 0 L -4 5"
                fill="none"
                stroke={color}
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </g>
        ))}

        {/* Air Conduction (AC) Symbols */}
        {acPoints.map(p => (
          <g key={`ac-sym-${p.freq}-${p.val}`} transform={`translate(${p.x}, ${p.y})`}>
            {isRight ? (
              // Right AC symbol: Red Circle 'O'
              <circle
                cx={0}
                cy={0}
                r={4.8}
                fill="#ffffff"
                stroke={color}
                strokeWidth="2.2"
              />
            ) : (
              // Left AC symbol: Blue Cross 'X'
              <g stroke={color} strokeWidth="2.2" strokeLinecap="round">
                <line x1={-4} y1={-4} x2={4} y2={4} />
                <line x1={-4} y1={4} x2={4} y2={-4} />
              </g>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
};
