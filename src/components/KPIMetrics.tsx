import { useEffect, useRef, useState } from 'react';
import { TrendingDown, Database, Layers, Activity } from 'lucide-react';

interface TelemetryCardConfig {
  icon: React.ElementType;
  metricValue: string;
  metricLabel: string;
  supportingText: string;
  accentColor: string;
  glowColor: string;
  numericTarget: number;
  numericFormat: 'decimal-3' | 'integer-comma' | 'integer-plain' | 'percent-1';
  animationDelay: number;
}

const telemetryCards: TelemetryCardConfig[] = [
  {
    icon: TrendingDown,
    metricValue: '0.124',
    metricLabel: 'Log-RMSE Score',
    supportingText: 'Top-Tier Test Score Verification',
    accentColor: '#10B981',
    glowColor: 'rgba(16,185,129,0.12)',
    numericTarget: 124,
    numericFormat: 'decimal-3',
    animationDelay: 0,
  },
  {
    icon: Database,
    metricValue: '1,460',
    metricLabel: 'Training Records',
    supportingText: 'Ames Housing Dataset Records',
    accentColor: '#06B6D4',
    glowColor: 'rgba(6,182,212,0.12)',
    numericTarget: 1460,
    numericFormat: 'integer-comma',
    animationDelay: 100,
  },
  {
    icon: Layers,
    metricValue: '79',
    metricLabel: 'Explanatory Features',
    supportingText: 'Collected Architectural Elements',
    accentColor: '#F59E0B',
    glowColor: 'rgba(245,158,11,0.10)',
    numericTarget: 79,
    numericFormat: 'integer-plain',
    animationDelay: 200,
  },
  {
    icon: Activity,
    metricValue: '84.2%',
    metricLabel: 'R² Variance Explained',
    supportingText: 'Validated Multi-Variable Curve',
    accentColor: '#A78BFA',
    glowColor: 'rgba(167,139,250,0.10)',
    numericTarget: 842,
    numericFormat: 'percent-1',
    animationDelay: 300,
  },
];

/**
 * Formats a raw integer counter back into the display format for the given card.
 */
function formatCounterValue(rawCount: number, format: TelemetryCardConfig['numericFormat']): string {
  switch (format) {
    case 'decimal-3':
      return (rawCount / 1000).toFixed(3);
    case 'integer-comma':
      return rawCount.toLocaleString('en-US');
    case 'integer-plain':
      return rawCount.toString();
    case 'percent-1':
      return (rawCount / 10).toFixed(1) + '%';
  }
}

/**
 * Single animated telemetry card. The numeric value counts up from zero on mount
 * using requestAnimationFrame for a smooth 1.4-second easing curve.
 */
function TelemetryCard({ card }: { card: TelemetryCardConfig }) {
  const [displayCount, setDisplayCount] = useState(0);
  const animationFrameRef = useRef<number>(0);
  const startTimestampRef = useRef<number | null>(null);
  const ANIMATION_DURATION_MS = 1400;

  useEffect(() => {
    const delayTimer = setTimeout(() => {
      const animateFrame = (timestamp: number) => {
        if (!startTimestampRef.current) startTimestampRef.current = timestamp;
        const elapsedMs = timestamp - startTimestampRef.current;
        const progressRatio = Math.min(elapsedMs / ANIMATION_DURATION_MS, 1);
        // Ease-out cubic for a natural deceleration
        const easedProgress = 1 - Math.pow(1 - progressRatio, 3);
        setDisplayCount(Math.round(card.numericTarget * easedProgress));
        if (progressRatio < 1) {
          animationFrameRef.current = requestAnimationFrame(animateFrame);
        }
      };
      animationFrameRef.current = requestAnimationFrame(animateFrame);
    }, card.animationDelay);

    return () => {
      clearTimeout(delayTimer);
      cancelAnimationFrame(animationFrameRef.current);
    };
  }, [card.numericTarget, card.animationDelay]);

  const IconComponent = card.icon;

  return (
    <div
      className="glass-panel p-4 flex flex-col gap-3 relative overflow-hidden transition-transform duration-200 hover:-translate-y-0.5"
      style={{ boxShadow: `0 4px 24px ${card.glowColor}` }}
    >
      {/* Subtle top-right gradient orb */}
      <div
        className="absolute -top-6 -right-6 w-24 h-24 rounded-full opacity-30 blur-2xl pointer-events-none"
        style={{ background: card.accentColor }}
      />

      <div className="flex items-center justify-between">
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: `${card.accentColor}18`, border: `1px solid ${card.accentColor}30` }}
        >
          <IconComponent size={16} style={{ color: card.accentColor }} />
        </div>
        <span
          className="text-[9px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full"
          style={{
            color: card.accentColor,
            background: `${card.accentColor}14`,
            border: `1px solid ${card.accentColor}25`,
          }}
        >
          Live
        </span>
      </div>

      <div>
        <p
          className="text-2xl font-bold font-mono leading-none"
          style={{ color: card.accentColor }}
        >
          {formatCounterValue(displayCount, card.numericFormat)}
        </p>
        <p className="text-xs font-semibold mt-1" style={{ color: '#CBD5E1' }}>{card.metricLabel}</p>
        <p className="text-[10px] mt-0.5" style={{ color: '#64748B' }}>{card.supportingText}</p>
      </div>
    </div>
  );
}

/**
 * KPI Telemetry Strip — renders four animated metric cards in a responsive grid.
 */
export default function KPIMetrics() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {telemetryCards.map((card) => (
        <TelemetryCard key={card.metricLabel} card={card} />
      ))}
    </div>
  );
}
