import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Label,
} from 'recharts';
import { amesScatterSamples } from '../data/amesDataset';
import { BarChart2, Activity } from 'lucide-react';

/** Custom tooltip rendered inside the scatter charts */
function ScatterTooltipContent({
  active,
  payload,
  xLabel,
  yLabel,
  xFormatter,
  yFormatter,
}: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  xLabel: string;
  yLabel: string;
  xFormatter: (v: number) => string;
  yFormatter: (v: number) => string;
}) {
  if (!active || !payload || payload.length < 2) return null;
  return (
    <div
      className="rounded-lg px-3 py-2.5 text-xs"
      style={{
        background: 'rgba(22,31,48,0.95)',
        border: '1px solid rgba(35,53,84,0.7)',
        backdropFilter: 'blur(12px)',
      }}
    >
      <p style={{ color: '#94A3B8' }}>
        {xLabel}: <span style={{ color: '#CBD5E1', fontFamily: 'monospace' }}>{xFormatter(payload[0].value)}</span>
      </p>
      <p style={{ color: '#94A3B8' }}>
        {yLabel}: <span style={{ color: '#10B981', fontFamily: 'monospace' }}>{yFormatter(payload[1].value)}</span>
      </p>
    </div>
  );
}

/**
 * Least-squares regression line endpoints computed from the 50 sample records.
 * Returns two endpoint coordinates suitable for Recharts ReferenceLine.
 */
function computeRegressionLineEndpoints(): { x1: number; y1: number; x2: number; y2: number } {
  const n = amesScatterSamples.length;
  const sumX = amesScatterSamples.reduce((acc, r) => acc + r.aboveGradeLivingAreaSqFt, 0);
  const sumY = amesScatterSamples.reduce((acc, r) => acc + r.salePrice, 0);
  const sumXY = amesScatterSamples.reduce(
    (acc, r) => acc + r.aboveGradeLivingAreaSqFt * r.salePrice, 0
  );
  const sumX2 = amesScatterSamples.reduce(
    (acc, r) => acc + r.aboveGradeLivingAreaSqFt * r.aboveGradeLivingAreaSqFt, 0
  );

  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  const xMin = 500;
  const xMax = 4500;
  return {
    x1: xMin,
    y1: Math.round(intercept + slope * xMin),
    x2: xMax,
    y2: Math.round(intercept + slope * xMax),
  };
}

const regressionEndpoints = computeRegressionLineEndpoints();

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export default function DataVisualization() {
  const scatterData = amesScatterSamples.map((r) => ({
    livingArea: r.aboveGradeLivingAreaSqFt,
    salePrice: r.salePrice,
  }));

  const residualData = amesScatterSamples.map((r) => ({
    predicted: r.predictedSalePrice,
    residual: r.predictionResidual,
  }));

  return (
    <div className="space-y-5">
      {/* Chart A — Scatter Distribution */}
      <div className="glass-panel p-5">
        <div className="flex items-center gap-2 mb-1">
          <BarChart2 size={15} style={{ color: '#10B981' }} />
          <h2 className="text-sm font-bold text-white">Chart A — Bivariate Distribution: Living Area vs. Sale Price</h2>
        </div>
        <p className="text-xs mb-4" style={{ color: '#64748B' }}>
          50 Ames training records plotted with an OLS regression vector. Each dot represents one property transaction.
        </p>

        <div className="h-[340px]">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 10, right: 20, bottom: 30, left: 20 }}>
              <defs>
                <linearGradient id="scatterFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10B981" stopOpacity={0.9} />
                  <stop offset="100%" stopColor="#06B6D4" stopOpacity={0.6} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(35,53,84,0.5)"
                vertical={true}
                horizontal={true}
              />
              <XAxis
                dataKey="livingArea"
                type="number"
                domain={[400, 5000]}
                tick={{ fill: '#64748B', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
                tickLine={false}
                axisLine={{ stroke: 'rgba(35,53,84,0.6)' }}
                tickFormatter={(v: number) => `${(v / 1000).toFixed(1)}k`}
              >
                <Label
                  value="Above-Grade Living Area (sq ft)"
                  offset={-10}
                  position="insideBottom"
                  style={{ fill: '#94A3B8', fontSize: 11 }}
                />
              </XAxis>
              <YAxis
                dataKey="salePrice"
                type="number"
                domain={[50000, 800000]}
                tick={{ fill: '#64748B', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
                tickLine={false}
                axisLine={{ stroke: 'rgba(35,53,84,0.6)' }}
                tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
                width={55}
              >
                <Label
                  value="Sale Price (USD)"
                  angle={-90}
                  position="insideLeft"
                  offset={15}
                  style={{ fill: '#94A3B8', fontSize: 11 }}
                />
              </YAxis>
              <Tooltip
                content={
                  <ScatterTooltipContent
                    xLabel="Living Area"
                    yLabel="Sale Price"
                    xFormatter={(v) => `${v.toLocaleString()} sq ft`}
                    yFormatter={(v) => currencyFormatter.format(v)}
                  />
                }
              />
              {/* OLS regression line rendered as two reference lines forming a segment */}
              <ReferenceLine
                segment={[
                  { x: regressionEndpoints.x1, y: regressionEndpoints.y1 },
                  { x: regressionEndpoints.x2, y: regressionEndpoints.y2 },
                ]}
                stroke="#10B981"
                strokeWidth={2}
                strokeDasharray="0"
                label={{ value: 'OLS Fit', position: 'insideTopRight', fill: '#10B981', fontSize: 10 }}
              />
              <Scatter
                data={scatterData}
                fill="url(#scatterFill)"
                fillOpacity={0.75}
                r={4}
              />
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-5 mt-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full" style={{ background: '#10B981' }} />
            <span className="text-[11px]" style={{ color: '#94A3B8' }}>Observed Sale Price</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="w-8 h-0.5"
              style={{ background: '#10B981', display: 'inline-block' }}
            />
            <span className="text-[11px]" style={{ color: '#94A3B8' }}>OLS Regression Line</span>
          </div>
          <span className="text-[11px] ml-auto" style={{ color: '#64748B' }}>
            n = 50 records · Ames Training Partition
          </span>
        </div>
      </div>

      {/* Chart B — Residual Analysis */}
      <div className="glass-panel p-5">
        <div className="flex items-center gap-2 mb-1">
          <Activity size={15} style={{ color: '#06B6D4' }} />
          <h2 className="text-sm font-bold text-white">Chart B — Residual Analysis: Predicted Price vs. Prediction Error</h2>
        </div>
        <p className="text-xs mb-4" style={{ color: '#64748B' }}>
          Error residuals plotted against fitted values. An ideal model produces a horizontal band centered on zero with constant variance (homoskedasticity).
        </p>

        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 10, right: 20, bottom: 30, left: 20 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(35,53,84,0.5)"
              />
              <XAxis
                dataKey="predicted"
                type="number"
                domain={[80000, 520000]}
                tick={{ fill: '#64748B', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
                tickLine={false}
                axisLine={{ stroke: 'rgba(35,53,84,0.6)' }}
                tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
              >
                <Label
                  value="Fitted (Predicted) Sale Price"
                  offset={-10}
                  position="insideBottom"
                  style={{ fill: '#94A3B8', fontSize: 11 }}
                />
              </XAxis>
              <YAxis
                dataKey="residual"
                type="number"
                domain={[-120000, 320000]}
                tick={{ fill: '#64748B', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
                tickLine={false}
                axisLine={{ stroke: 'rgba(35,53,84,0.6)' }}
                tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
                width={60}
              >
                <Label
                  value="Residual Error (Actual − Predicted)"
                  angle={-90}
                  position="insideLeft"
                  offset={15}
                  style={{ fill: '#94A3B8', fontSize: 11 }}
                />
              </YAxis>
              <Tooltip
                content={
                  <ScatterTooltipContent
                    xLabel="Predicted"
                    yLabel="Residual"
                    xFormatter={(v) => currencyFormatter.format(v)}
                    yFormatter={(v) => `${v >= 0 ? '+' : ''}${currencyFormatter.format(v)}`}
                  />
                }
              />
              {/* Zero-residual reference line — the ideal model boundary */}
              <ReferenceLine
                y={0}
                stroke="#06B6D4"
                strokeWidth={1.5}
                strokeDasharray="6 3"
                label={{ value: 'Zero Error', position: 'insideTopRight', fill: '#06B6D4', fontSize: 10 }}
              />
              <Scatter
                data={residualData}
                fill="#06B6D4"
                fillOpacity={0.65}
                r={4}
              />
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        {/* Residual statistics */}
        <div className="grid grid-cols-3 gap-3 mt-4">
          {[
            {
              label: 'Mean Residual',
              value: (() => {
                const mean =
                  amesScatterSamples.reduce((s, r) => s + r.predictionResidual, 0) /
                  amesScatterSamples.length;
                return `${mean >= 0 ? '+' : ''}$${Math.abs(mean / 1000).toFixed(1)}k`;
              })(),
              note: 'Bias indicator (near-zero is ideal)',
              color: '#06B6D4',
            },
            {
              label: 'RMSE',
              value: (() => {
                const mse =
                  amesScatterSamples.reduce((s, r) => s + r.predictionResidual ** 2, 0) /
                  amesScatterSamples.length;
                return `$${(Math.sqrt(mse) / 1000).toFixed(1)}k`;
              })(),
              note: 'Root mean squared dollar error',
              color: '#F59E0B',
            },
            {
              label: 'Max |Error|',
              value: (() => {
                const maxErr = Math.max(
                  ...amesScatterSamples.map((r) => Math.abs(r.predictionResidual))
                );
                return `$${(maxErr / 1000).toFixed(0)}k`;
              })(),
              note: 'Worst-case outlier residual',
              color: '#F43F5E',
            },
          ].map(({ label, value, note, color }) => (
            <div
              key={label}
              className="rounded-lg p-3 text-center"
              style={{ background: 'rgba(22,31,48,0.5)', border: '1px solid rgba(35,53,84,0.4)' }}
            >
              <p className="text-[10px]" style={{ color: '#64748B' }}>{label}</p>
              <p className="text-base font-bold font-mono mt-0.5" style={{ color }}>{value}</p>
              <p className="text-[9px] mt-0.5" style={{ color: '#4B5563' }}>{note}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
