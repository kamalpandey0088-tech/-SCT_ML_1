import { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';
import { algorithmBenchmarks, generateSubmissionRows, encodeSubmissionAsCsv } from '../data/amesDataset';
import { Download, GitCompare, Trophy, Table2 } from 'lucide-react';

const PREVIEW_ROW_COUNT = 20;

/** Custom bar tooltip showing Log-RMSE score and cross-validation context */
function BenchmarkBarTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: (typeof algorithmBenchmarks)[0] }>;
}) {
  if (!active || !payload || !payload[0]) return null;
  const benchmark = payload[0].payload;
  return (
    <div
      className="rounded-lg px-3 py-2.5 text-xs"
      style={{
        background: 'rgba(22,31,48,0.95)',
        border: '1px solid rgba(35,53,84,0.7)',
        backdropFilter: 'blur(12px)',
      }}
    >
      <p className="font-semibold mb-1" style={{ color: '#CBD5E1' }}>{benchmark.algorithmLabel}</p>
      <p style={{ color: '#94A3B8' }}>
        Log-RMSE:{' '}
        <span style={{ color: benchmark.colorClass, fontFamily: 'monospace' }}>
          {benchmark.logRmseScore.toFixed(3)}
        </span>
      </p>
      <p style={{ color: '#64748B' }}>CV Folds: {benchmark.crossValidationFolds}-fold stratified</p>
    </div>
  );
}

/**
 * Triggers a browser file download for the generated submission CSV.
 * Uses the native Blob + URL.createObjectURL approach for zero-backend dependency.
 */
function downloadCsvFile(csvContent: string, fileName: string): void {
  const csvBlob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const objectUrl = URL.createObjectURL(csvBlob);
  const downloadAnchor = document.createElement('a');
  downloadAnchor.href = objectUrl;
  downloadAnchor.download = fileName;
  downloadAnchor.style.display = 'none';
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  document.body.removeChild(downloadAnchor);
  // Release the object URL after a short delay to ensure the download initiates
  setTimeout(() => URL.revokeObjectURL(objectUrl), 2000);
}

export default function KaggleExporter() {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadCount, setDownloadCount] = useState(0);

  const allSubmissionRows = generateSubmissionRows(100);
  const previewRows = allSubmissionRows.slice(0, PREVIEW_ROW_COUNT);

  // Determine the best (lowest) and worst (highest) performers for ranking markers
  const sortedByScore = [...algorithmBenchmarks].sort((a, b) => a.logRmseScore - b.logRmseScore);
  const bestAlgorithmLabel = sortedByScore[0].algorithmLabel;

  const handleSubmissionDownload = () => {
    setIsDownloading(true);
    const csvContent = encodeSubmissionAsCsv(allSubmissionRows);
    downloadCsvFile(csvContent, 'ames_housing_submission.csv');
    setTimeout(() => {
      setIsDownloading(false);
      setDownloadCount((prev) => prev + 1);
    }, 800);
  };

  // Bar chart data — invert score for visual height (lower RMSE = better = taller bar)
  const barChartData = algorithmBenchmarks.map((benchmark) => ({
    ...benchmark,
    displayScore: benchmark.logRmseScore,
    invertedScore: parseFloat((0.25 - benchmark.logRmseScore).toFixed(3)),
  }));

  return (
    <div className="space-y-5">
      {/* Benchmark Bar Chart */}
      <div className="glass-panel p-5">
        <div className="flex items-center gap-2 mb-1">
          <GitCompare size={15} style={{ color: '#10B981' }} />
          <h2 className="text-sm font-bold text-white">Algorithm Performance Benchmarks</h2>
        </div>
        <p className="text-xs mb-4" style={{ color: '#64748B' }}>
          Cross-validated Log-RMSE scores across four regression paradigms. Lower is better.
          The optimised multiple regression framework achieves a <span style={{ color: '#10B981' }}>0.124</span> Log-RMSE.
        </p>

        <div className="h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={barChartData}
              margin={{ top: 10, right: 15, left: 5, bottom: 10 }}
              barCategoryGap="30%"
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(35,53,84,0.5)"
                horizontal={true}
                vertical={false}
              />
              <XAxis
                dataKey="algorithmLabel"
                tick={{ fill: '#64748B', fontSize: 10 }}
                tickLine={false}
                axisLine={{ stroke: 'rgba(35,53,84,0.5)' }}
                interval={0}
                tickFormatter={(label: string) => label.split(' ').slice(0, 2).join(' ')}
              />
              <YAxis
                domain={[0.09, 0.20]}
                tick={{ fill: '#64748B', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v: number) => v.toFixed(3)}
                label={{
                  value: 'Log-RMSE (↓ Better)',
                  angle: -90,
                  position: 'insideLeft',
                  offset: 15,
                  style: { fill: '#94A3B8', fontSize: 10 },
                }}
                width={60}
              />
              <Tooltip content={<BenchmarkBarTooltip />} cursor={{ fill: 'rgba(35,53,84,0.2)' }} />
              <ReferenceLine
                y={0.124}
                stroke="#10B981"
                strokeDasharray="6 3"
                strokeWidth={1.5}
                label={{ value: 'Our Model', position: 'insideTopRight', fill: '#10B981', fontSize: 10 }}
              />
              <Bar dataKey="displayScore" radius={[4, 4, 0, 0]}>
                {barChartData.map((entry, index) => (
                  <Cell
                    key={`bar-${index}`}
                    fill={entry.algorithmLabel === bestAlgorithmLabel
                      ? '#10B981'
                      : entry.colorClass}
                    fillOpacity={entry.algorithmLabel === bestAlgorithmLabel ? 1 : 0.7}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Horizontal score bars */}
        <div className="mt-4 space-y-2">
          {algorithmBenchmarks.map((benchmark) => {
            const scoreBarWidth = Math.max(
              15,
              ((0.20 - benchmark.logRmseScore) / (0.20 - 0.10)) * 100
            );
            return (
              <div key={benchmark.algorithmLabel} className="flex items-center gap-3">
                <p
                  className="text-[10px] w-44 flex-shrink-0 truncate"
                  style={{ color: '#94A3B8' }}
                  title={benchmark.algorithmLabel}
                >
                  {benchmark.algorithmLabel}
                </p>
                <div className="flex-1 h-2 rounded-full" style={{ background: 'rgba(35,53,84,0.5)' }}>
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${scoreBarWidth}%`,
                      background: benchmark.colorClass,
                      opacity: benchmark.algorithmLabel === bestAlgorithmLabel ? 1 : 0.7,
                    }}
                  />
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="font-mono text-xs" style={{ color: benchmark.colorClass }}>
                    {benchmark.logRmseScore.toFixed(3)}
                  </span>
                  {benchmark.algorithmLabel.includes('Optimized') && (
                    <Trophy size={11} style={{ color: '#10B981' }} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Submission Preview Table */}
      <div className="glass-panel p-5">
        <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Table2 size={15} style={{ color: '#06B6D4' }} />
            <div>
              <h2 className="text-sm font-bold text-white">Kaggle Submission Preview</h2>
              <p className="text-[10px]" style={{ color: '#64748B' }}>
                Format: Id, SalePrice — first {PREVIEW_ROW_COUNT} of 100 generated predictions
              </p>
            </div>
          </div>

          {/* Download button */}
          <button
            onClick={handleSubmissionDownload}
            disabled={isDownloading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 disabled:opacity-70"
            style={{
              background: isDownloading
                ? 'rgba(16,185,129,0.20)'
                : 'linear-gradient(135deg, #10B981 0%, #06B6D4 100%)',
              color: '#0B0F19',
              boxShadow: isDownloading ? 'none' : '0 4px 16px rgba(16,185,129,0.35)',
            }}
          >
            <Download size={14} />
            {isDownloading ? 'Generating...' : 'Download submission.csv'}
          </button>
        </div>

        {downloadCount > 0 && (
          <div
            className="mb-3 rounded-lg px-3 py-2 flex items-center gap-2"
            style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.20)' }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
            <span className="text-xs" style={{ color: '#10B981' }}>
              ames_housing_submission.csv downloaded successfully ({downloadCount}×)
            </span>
          </div>
        )}

        {/* Table */}
        <div
          className="rounded-xl overflow-hidden"
          style={{ border: '1px solid rgba(35,53,84,0.5)' }}
        >
          <div
            className="grid grid-cols-2 px-4 py-2"
            style={{
              background: 'rgba(35,53,84,0.3)',
              borderBottom: '1px solid rgba(35,53,84,0.5)',
            }}
          >
            <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: '#94A3B8' }}>Id</p>
            <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: '#94A3B8' }}>SalePrice</p>
          </div>
          <div className="divide-y divide-[rgba(35,53,84,0.25)]">
            {previewRows.map((row, idx) => (
              <div
                key={row.id}
                className="grid grid-cols-2 px-4 py-2.5 hover:bg-white/[0.015] transition-colors duration-100"
              >
                <span
                  className="text-xs font-mono"
                  style={{ color: idx % 2 === 0 ? '#94A3B8' : '#CBD5E1' }}
                >
                  {row.id}
                </span>
                <span className="text-xs font-mono font-semibold" style={{ color: '#10B981' }}>
                  {row.salePrice.toLocaleString('en-US')}
                </span>
              </div>
            ))}
          </div>
          <div
            className="px-4 py-2.5 text-center text-[10px]"
            style={{
              background: 'rgba(22,31,48,0.4)',
              borderTop: '1px solid rgba(35,53,84,0.4)',
              color: '#64748B',
            }}
          >
            Showing {PREVIEW_ROW_COUNT} of 100 rows · Download CSV for complete submission
          </div>
        </div>

        {/* CSV format spec */}
        <div
          className="mt-4 rounded-lg p-3"
          style={{ background: 'rgba(11,15,25,0.6)', border: '1px solid rgba(35,53,84,0.4)' }}
        >
          <p className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: '#64748B' }}>
            Submission File Specification
          </p>
          <code className="text-[11px] font-mono block" style={{ color: '#94A3B8' }}>
            {`Id,SalePrice\n1461,${previewRows[0]?.salePrice ?? 185000}\n1462,${previewRows[1]?.salePrice ?? 192000}\n...`}
          </code>
          <p className="text-[10px] mt-2" style={{ color: '#4B5563' }}>
            RFC 4180 compliant CSV · UTF-8 encoded · CRLF line endings · 101 rows (header + 100 predictions)
          </p>
        </div>
      </div>
    </div>
  );
}
