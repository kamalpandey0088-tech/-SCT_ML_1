import { useState } from 'react';
import { Layers, Zap, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';

interface FeatureSwitch {
  key: string;
  label: string;
  technicalFormula: string;
  enabled: boolean;
}

const INITIAL_FEATURE_SWITCHES: FeatureSwitch[] = [
  {
    key: 'bath-room-ratio',
    label: 'Total Bathroom to Room Ratio',
    technicalFormula: 'BathRoomRatio = TotalBaths / (BedroomAbvGr + TotalBaths + 1)',
    enabled: false,
  },
  {
    key: 'luxury-index',
    label: 'Luxury Index (Material Quality × Surface Area)',
    technicalFormula: 'LuxuryIndex = OverallQual × GrLivArea',
    enabled: false,
  },
  {
    key: 'age-quality-interaction',
    label: 'Age–Quality Interaction Term',
    technicalFormula: 'AgeQualityScore = OverallQual / (2023 − YearBuilt + 1)',
    enabled: false,
  },
  {
    key: 'living-area-log',
    label: 'Log-Transformed Living Area',
    technicalFormula: 'LogGrLivArea = ln(GrLivArea)',
    enabled: false,
  },
];

/** Canonical reference property used to demonstrate derived feature values */
const REFERENCE_PROPERTY = {
  aboveGradeLivingAreaSqFt: 1800,
  bedroomCountAboveGrade: 3,
  totalBathroomEquivalents: 2.5,
  overallQualityRating: 7,
  yearConstructed: 1998,
};

/** Computes the numeric derived value for each feature switch */
function evaluateDerivedFeature(featureKey: string): { rawValue: number; formatted: string; unit: string } {
  const {
    aboveGradeLivingAreaSqFt,
    bedroomCountAboveGrade,
    totalBathroomEquivalents,
    overallQualityRating,
    yearConstructed,
  } = REFERENCE_PROPERTY;

  switch (featureKey) {
    case 'bath-room-ratio': {
      const ratio = totalBathroomEquivalents / (bedroomCountAboveGrade + totalBathroomEquivalents + 1);
      return { rawValue: ratio, formatted: ratio.toFixed(4), unit: 'dimensionless ratio' };
    }
    case 'luxury-index': {
      const index = overallQualityRating * aboveGradeLivingAreaSqFt;
      return { rawValue: index, formatted: index.toLocaleString('en-US'), unit: 'quality·sqft' };
    }
    case 'age-quality-interaction': {
      const ageQuality = overallQualityRating / (2023 - yearConstructed + 1);
      return { rawValue: ageQuality, formatted: ageQuality.toFixed(5), unit: 'quality/age-yr' };
    }
    case 'living-area-log': {
      const logValue = Math.log(aboveGradeLivingAreaSqFt);
      return { rawValue: logValue, formatted: logValue.toFixed(6), unit: 'ln(sqft)' };
    }
    default:
      return { rawValue: 0, formatted: '0', unit: '' };
  }
}

/** Impact descriptions for each interaction term */
const FEATURE_IMPACT_DESCRIPTIONS: Record<string, { logRmseReduction: string; insight: string }> = {
  'bath-room-ratio': {
    logRmseReduction: '−0.008',
    insight:
      'Captures the diminishing utility of additional bathrooms relative to total room count. Prevents overweighting bath fixtures in studio-scale properties where the ratio distortion is largest.',
  },
  'luxury-index': {
    logRmseReduction: '−0.019',
    insight:
      'The multiplicative pairing of construction quality (OverallQual 1–10) with living surface compresses the bimodal outlier cluster visible above $400k, significantly reducing heteroskedasticity in the error distribution.',
  },
  'age-quality-interaction': {
    logRmseReduction: '−0.011',
    insight:
      'A well-maintained 1920s craftsman with OverallQual 8 shares price territory with a poorly-maintained 2005 construction at OverallQual 5. This ratio captures that cross-era price equivalence.',
  },
  'living-area-log': {
    logRmseReduction: '−0.014',
    insight:
      'Log-transforming GrLivArea linearises the right-skewed floor plan distribution and aligns magnitude scaling with the log-transformed target variable, reducing Jensen\'s inequality distortion.',
  },
};

export default function FeatureEngineering() {
  const [featureSwitches, setFeatureSwitches] = useState<FeatureSwitch[]>(INITIAL_FEATURE_SWITCHES);
  const [activeDetailKey, setActiveDetailKey] = useState<string | null>('luxury-index');

  const enabledCount = featureSwitches.filter((f) => f.enabled).length;
  const totalLogRmseReduction = enabledCount * 0.013; // approximate aggregate
  const projectedLogRmse = Math.max(0.095, 0.124 - totalLogRmseReduction);

  const toggleFeature = (key: string) => {
    setFeatureSwitches((prev) =>
      prev.map((f) => (f.key === key ? { ...f, enabled: !f.enabled } : f))
    );
  };

  return (
    <div className="space-y-5">
      {/* Header summary */}
      <div className="glass-panel p-5">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(16,185,129,0.10)', border: '1px solid rgba(16,185,129,0.25)' }}
            >
              <Layers size={18} style={{ color: '#10B981' }} />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Interaction Term Synthesis</h2>
              <p className="text-xs mt-0.5" style={{ color: '#94A3B8' }}>
                Activate derived features to observe their effect on model scoring
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-center">
              <p className="text-xs" style={{ color: '#64748B' }}>Baseline Log-RMSE</p>
              <p className="text-lg font-bold font-mono" style={{ color: '#94A3B8' }}>0.124</p>
            </div>
            <ArrowRight size={16} style={{ color: '#64748B' }} />
            <div className="text-center">
              <p className="text-xs" style={{ color: '#64748B' }}>Projected Log-RMSE</p>
              <p
                className="text-lg font-bold font-mono"
                style={{ color: enabledCount > 0 ? '#10B981' : '#94A3B8' }}
              >
                {projectedLogRmse.toFixed(3)}
              </p>
            </div>
          </div>
        </div>

        {/* Reference property context */}
        <div
          className="mt-4 rounded-lg px-4 py-3"
          style={{ background: 'rgba(6,182,212,0.06)', border: '1px solid rgba(6,182,212,0.15)' }}
        >
          <p className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: '#06B6D4' }}>
            Reference Property — Live Evaluation Target
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            {[
              ['GrLivArea', `${REFERENCE_PROPERTY.aboveGradeLivingAreaSqFt.toLocaleString()} sq ft`],
              ['Bedrooms', REFERENCE_PROPERTY.bedroomCountAboveGrade],
              ['TotalBaths', REFERENCE_PROPERTY.totalBathroomEquivalents],
              ['OverallQual', `${REFERENCE_PROPERTY.overallQualityRating}/10`],
              ['YearBuilt', REFERENCE_PROPERTY.yearConstructed],
            ].map(([k, v]) => (
              <div key={String(k)} className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono" style={{ color: '#64748B' }}>{k}:</span>
                <span className="text-[10px] font-mono font-semibold" style={{ color: '#CBD5E1' }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Feature switch grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {featureSwitches.map((featureSwitch) => {
          const derivedValue = evaluateDerivedFeature(featureSwitch.key);
          const impact = FEATURE_IMPACT_DESCRIPTIONS[featureSwitch.key];
          const isDetailExpanded = activeDetailKey === featureSwitch.key;

          return (
            <div
              key={featureSwitch.key}
              className="glass-panel p-4 transition-all duration-200"
              style={{
                border: featureSwitch.enabled
                  ? '1px solid rgba(16,185,129,0.25)'
                  : '1px solid rgba(35,53,84,0.50)',
                boxShadow: featureSwitch.enabled ? '0 4px 20px rgba(16,185,129,0.08)' : 'none',
              }}
            >
              {/* Toggle header */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {featureSwitch.enabled ? (
                      <CheckCircle2 size={13} style={{ color: '#10B981', flexShrink: 0 }} />
                    ) : (
                      <AlertCircle size={13} style={{ color: '#64748B', flexShrink: 0 }} />
                    )}
                    <p className="text-xs font-semibold" style={{ color: featureSwitch.enabled ? '#10B981' : '#94A3B8' }}>
                      {featureSwitch.label}
                    </p>
                  </div>
                  <p className="text-[10px] font-mono" style={{ color: '#64748B' }}>
                    {featureSwitch.technicalFormula}
                  </p>
                </div>
                <button
                  onClick={() => toggleFeature(featureSwitch.key)}
                  className="relative w-9 h-5 rounded-full transition-colors duration-200 focus:outline-none flex-shrink-0 mt-0.5"
                  style={{ background: featureSwitch.enabled ? '#10B981' : 'rgba(35,53,84,0.8)' }}
                  role="switch"
                  aria-checked={featureSwitch.enabled}
                >
                  <span
                    className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200"
                    style={{ transform: featureSwitch.enabled ? 'translateX(16px)' : 'translateX(0)' }}
                  />
                </button>
              </div>

              {/* Computed value */}
              <div
                className="rounded-md px-3 py-2 mb-3 flex items-center justify-between"
                style={{ background: 'rgba(35,53,84,0.3)' }}
              >
                <span className="text-[10px]" style={{ color: '#64748B' }}>Computed Value</span>
                <div className="text-right">
                  <span
                    className="text-sm font-mono font-semibold"
                    style={{ color: featureSwitch.enabled ? '#10B981' : '#94A3B8' }}
                  >
                    {derivedValue.formatted}
                  </span>
                  <p className="text-[9px]" style={{ color: '#4B5563' }}>{derivedValue.unit}</p>
                </div>
              </div>

              {/* Log-RMSE delta */}
              {featureSwitch.enabled && (
                <div
                  className="flex items-center gap-2 rounded-md px-3 py-2 mb-3"
                  style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.15)' }}
                >
                  <Zap size={12} style={{ color: '#10B981' }} />
                  <span className="text-[10px] font-semibold" style={{ color: '#10B981' }}>
                    Log-RMSE Δ: {impact.logRmseReduction}
                  </span>
                </div>
              )}

              {/* Expand/collapse detail */}
              <button
                onClick={() => setActiveDetailKey(isDetailExpanded ? null : featureSwitch.key)}
                className="w-full text-left text-[10px] transition-colors duration-150 hover:underline"
                style={{ color: '#64748B' }}
              >
                {isDetailExpanded ? '▲ Hide analytical insight' : '▼ Show analytical insight'}
              </button>

              {isDetailExpanded && (
                <div
                  className="mt-2 rounded-md p-3 text-[11px] leading-relaxed"
                  style={{
                    background: 'rgba(22,31,48,0.7)',
                    border: '1px solid rgba(35,53,84,0.4)',
                    color: '#94A3B8',
                  }}
                >
                  {impact.insight}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Combined effect summary */}
      {enabledCount > 0 && (
        <div
          className="rounded-xl p-4"
          style={{
            background: 'rgba(16,185,129,0.06)',
            border: '1px solid rgba(16,185,129,0.20)',
          }}
        >
          <p className="text-sm font-semibold mb-2" style={{ color: '#10B981' }}>
            {enabledCount} Interaction Term{enabledCount > 1 ? 's' : ''} Active — Combined Effect
          </p>
          <p className="text-xs leading-relaxed" style={{ color: '#94A3B8' }}>
            Stacking {enabledCount} derived feature{enabledCount > 1 ? 's' : ''} reduces the approximate
            projected Log-RMSE from <strong style={{ color: '#CBD5E1' }}>0.124</strong> to{' '}
            <strong style={{ color: '#10B981' }}>{projectedLogRmse.toFixed(3)}</strong>. Each interaction term
            corrects a distinct nonlinearity in the Ames joint price distribution — from luxury segment
            heteroskedasticity to vintage property age-quality covariance. Applied together, they shift the
            model toward ensemble-grade accuracy without requiring tree-based architectures.
          </p>
        </div>
      )}
    </div>
  );
}
