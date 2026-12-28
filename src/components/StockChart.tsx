import React, { useMemo, useState } from 'react';
import { CandlePoint } from '../types/trading';
import { formatINR, formatUSD } from '../data/seedData';

interface StockChartProps {
  candles: CandlePoint[];
  chartType: 'candle' | 'line';
  isPositive: boolean;
  currency?: 'INR' | 'USD';
  timeframe?: string;
}

export function StockChart({ candles, chartType, isPositive, currency = 'INR', timeframe }: StockChartProps) {
  const fmt = currency === 'USD' ? formatUSD : formatINR;
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const width = 640;
  const height = 260;
  const padTop = 18;
  const padBottom = 26;
  const padLeft = 10;
  const padRight = 56;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const { minP, maxP, range } = useMemo(() => {
    if (candles.length === 0) return { minP: 0, maxP: 100, range: 100 };
    const lows = candles.map((c) => c.low);
    const highs = candles.map((c) => c.high);
    const rawMin = Math.min(...lows);
    const rawMax = Math.max(...highs);
    const buffer = (rawMax - rawMin) * 0.1 || rawMax * 0.02;
    return {
      minP: rawMin - buffer,
      maxP: rawMax + buffer,
      range: rawMax - rawMin + buffer * 2 || 1,
    };
  }, [candles]);

  const toY = (price: number) => padTop + ((maxP - price) / range) * plotH;
  const stepX = candles.length > 1 ? plotW / candles.length : plotW;
  const toX = (i: number) => padLeft + i * stepX + stepX / 2;

  const linePath = useMemo(() => {
    return candles
      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(c.close).toFixed(1)}`)
      .join(' ');
  }, [candles, minP, maxP]);

  const areaPath = useMemo(() => {
    if (candles.length === 0) return '';
    const lastX = toX(candles.length - 1).toFixed(1);
    const firstX = toX(0).toFixed(1);
    const bottomY = (padTop + plotH).toFixed(1);
    return `${linePath} L ${lastX} ${bottomY} L ${firstX} ${bottomY} Z`;
  }, [linePath, candles.length]);

  const activeCandle = hoverIdx !== null ? candles[hoverIdx] : candles[candles.length - 1];
  const gridTicks = [0, 0.25, 0.5, 0.75, 1];
  const strokeColor = isPositive ? '#22c55e' : '#ef4444';

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    const idx = Math.floor((relX - padLeft) / stepX);
    if (idx >= 0 && idx < candles.length) {
      setHoverIdx(idx);
    }
  };

  return (
    <div className="w-full select-none">
      {/* Live hovered OHLC readout */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-2 text-xs tabular-nums font-mono">
        <span className="text-zinc-400">
          {hoverIdx !== null
            ? activeCandle?.label
            : timeframe
              ? `Latest · ${timeframe} ${chartType === 'candle' ? 'candles' : 'line'}`
              : 'Latest Interval'}
        </span>
        {activeCandle && (
          <div className="flex flex-wrap items-center gap-3 text-[11px]">
            <span className="text-zinc-400">
              O <span className="text-zinc-100">{fmt(activeCandle.open, true)}</span>
            </span>
            <span className="text-zinc-400">
              H <span className="text-emerald-400">{fmt(activeCandle.high, true)}</span>
            </span>
            <span className="text-zinc-400">
              L <span className="text-red-400">{fmt(activeCandle.low, true)}</span>
            </span>
            <span className="text-zinc-400">
              C <span className="text-zinc-100">{fmt(activeCandle.close, true)}</span>
            </span>
          </div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-[220px] sm:h-[270px] touch-none cursor-crosshair"
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerMove}
        onPointerLeave={() => setHoverIdx(null)}
        role="img"
        aria-label="Simulated interactive stock price chart"
      >
        <defs>
          <linearGradient id="primumAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.32" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines */}
        {gridTicks.map((t) => {
          const y = padTop + plotH * t;
          const p = maxP - range * t;
          return (
            <g key={t}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={y}
                y2={y}
                stroke="rgba(168, 85, 247, 0.12)"
                strokeDasharray="3 4"
                strokeWidth="1"
              />
              <text
                x={width - padRight + 6}
                y={y + 4}
                fill="#71717a"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                {p.toFixed(range < 25 ? 2 : range < 100 ? 1 : 0)}
              </text>
            </g>
          );
        })}

        {/* Hover crosshair */}
        {hoverIdx !== null && activeCandle && (
          <g>
            <line
              x1={toX(hoverIdx)}
              x2={toX(hoverIdx)}
              y1={padTop}
              y2={padTop + plotH}
              stroke="rgba(185, 107, 255, 0.45)"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
            <line
              x1={padLeft}
              x2={width - padRight}
              y1={toY(activeCandle.close)}
              y2={toY(activeCandle.close)}
              stroke="rgba(185, 107, 255, 0.35)"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
          </g>
        )}

        {chartType === 'candle' ? (
          candles.map((c, i) => {
            const x = toX(i);
            const bullish = c.close >= c.open;
            const color = bullish ? '#22c55e' : '#ef4444';
            const bodyTop = toY(Math.max(c.open, c.close));
            const bodyBottom = toY(Math.min(c.open, c.close));
            const bodyH = Math.max(2.5, bodyBottom - bodyTop);
            const candleW = Math.max(3.5, Math.min(11, stepX * 0.56));
            const isActive = hoverIdx === i;

            return (
              <g key={`${c.label}-${i}`} opacity={hoverIdx === null || isActive ? 1 : 0.65}>
                <line
                  x1={x}
                  x2={x}
                  y1={toY(c.high)}
                  y2={toY(c.low)}
                  stroke={color}
                  strokeWidth={isActive ? 2.2 : 1.4}
                />
                <rect
                  x={x - candleW / 2}
                  y={bodyTop}
                  width={candleW}
                  height={bodyH}
                  rx={1.5}
                  fill={color}
                  stroke={isActive ? '#f3f1fa' : 'none'}
                  strokeWidth={isActive ? 1 : 0}
                />
              </g>
            );
          })
        ) : (
          <g>
            <path d={areaPath} fill="url(#primumAreaGrad)" />
            <path
              d={linePath}
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {hoverIdx !== null && activeCandle && (
              <circle
                cx={toX(hoverIdx)}
                cy={toY(activeCandle.close)}
                r={5}
                fill={strokeColor}
                stroke="#08070d"
                strokeWidth="2"
              />
            )}
          </g>
        )}

        {/* X-axis labels */}
        {candles
          .filter((_, i) => i === 0 || i === Math.floor(candles.length / 2) || i === candles.length - 1)
          .map((c) => {
            const idx = candles.indexOf(c);
            return (
              <text
                key={`${c.label}-x-${idx}`}
                x={toX(idx)}
                y={height - 6}
                textAnchor={idx === 0 ? 'start' : idx === candles.length - 1 ? 'end' : 'middle'}
                fill="#71717a"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                {c.label}
              </text>
            );
          })}
      </svg>
    </div>
  );
}
