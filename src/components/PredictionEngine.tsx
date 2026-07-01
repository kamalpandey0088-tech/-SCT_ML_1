import { useState, useCallback, useRef, useEffect } from 'react';
import { regressionCoefficients } from '../data/amesDataset';
import { Calculator, SlidersHorizontal, Info, TrendingUp } from 'lucide-react';

interface PropertyInputState {
  aboveGradeLivingAreaSqFt: number;
  bedroomCountAboveGrade: number;
  totalBathroomEquivalents: number;
  overallQualityRating: number;
  yearConstructed: number;
  applyQualityOverride: boolean;
  applyYearBuiltOverride: boolean;
}

const INITIAL_PROPERTY_STATE: PropertyInputState = {
  aboveGradeLivingAreaSqFt: 1500,
  bedroomCountAboveGrade: 3,
  totalBathroomEquivalents: 2,
  overallQualityRating: 7,
  yearConstructed: 1990,
  applyQualityOverride: false,
  applyYearBuiltOverride: false,
};

/**
 * Clamps a value to a given [min, max] interval with defensive NaN handling.
 */
function clampWithFallback(value: number, min: number, max: number, fallback: number): number {
  if (isNaN(value) || !isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, value));
}

/**
 * Core OLS inference formula for the Ames Housing Dataset.
 * All coefficient values are derived from the published regression analysis of the
 * 1,460-record training partition.
 */
function computeEstimatedSalePrice(inputs: PropertyInputState): number {
  const {
    intercept,
    livingAreaWeightPerSqFt,
    bedroomPenaltyPerUnit,
    bathroomPremiumPerUnit,
    overallQualityMultiplier,
    yearBuiltLinearAdjustment,
  } = regressionCoefficients;

  const baselineEstimate =
    intercept +
    livingAreaWeightPerSqFt * inputs.aboveGradeLivingAreaSqFt +
    bedroomPenaltyPerUnit * inputs.bedroomCountAboveGrade +
    bathroomPremiumPerUnit * inputs.totalBathroomEquivalents;

  const qualityAdjustment = inputs.applyQualityOverride
    ? overallQualityMultiplier * (inputs.overallQualityRating - 5)
    : 0;

  const yearBuiltAdjustment = inputs.applyYearBuiltOverride
    ? yearBuiltLinearAdjustment * (inputs.yearConstructed - 1970)
    : 0;

  return Math.max(40000, Math.round(baselineEstimate + qualityAdjustment + yearBuiltAdjustment));
}

/**
 * Decomposes the total sale price into its three primary feature contributions
 * for the stacked contribution bar visualization.
 */
function computeFeatureContributions(inputs: PropertyInputState, estimatedPrice: number) {
  const livingAreaContribution = Math.max(
    0,
    regressionCoefficients.livingAreaWeightPerSqFt * inputs.aboveGradeLivingAreaSqFt
  );
  const bathroomContribution = Math.max(
    0,
    regressionCoefficients.bathroomPremiumPerUnit * inputs.totalBathroomEquivalents
  );
  const structuralContribution = Math.max(
    0,
    regressionCoefficients.intercept +
      Math.max(0, regressionCoefficients.bedroomPenaltyPerUnit * inputs.bedroomCountAboveGrade)
  );

  const totalPositiveContributions = livingAreaContribution + bathroomContribution + structuralContribution;
  const safeTotal = totalPositiveContributions > 0 ? totalPositiveContributions : estimatedPrice;

  return {
    livingAreaFraction: (livingAreaContribution / safeTotal) * 100,
    bathroomFraction: (bathroomContribution / safeTotal) * 100,
    structuralFraction: (structuralContribution / safeTotal) * 100,
  };
}

/**
 * Formats a dollar amount with thousands separators and no fractional cents.
 */
function formatCurrencyUSD(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Animated price counter that smoothly transitions to a new target value.
 */
function useAnimatedPriceCounter(targetPrice: number): number {
  const [displayedPrice, setDisplayedPrice] = useState(targetPrice);
  const previousPriceRef = useRef(targetPrice);
  const animationRef = useRef<number>(0);

  useEffect(() => {
    const startValue = previousPriceRef.current;
    const delta = targetPrice - startValue;
    const TRANSITION_DURATION_MS = 600;
    let startTimestamp: number | null = null;

    cancelAnimationFrame(animationRef.current);

    const animateStep = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const elapsed = timestamp - startTimestamp;
      const progressRatio = Math.min(elapsed / TRANSITION_DURATION_MS, 1);
      const easedProgress = 1 - Math.pow(1 - progressRatio, 3);
      setDisplayedPrice(Math.round(startValue + delta * easedProgress));

      if (progressRatio < 1) {
        animationRef.current = requestAnimationFrame(animateStep);
      } else {
        previousPriceRef.current = targetPrice;
      }
    };

    animationRef.current = requestAnimationFrame(animateStep);
    return () => cancelAnimationFrame(animationRef.current);
  }, [targetPrice]);

  return displayedPrice;
}

/** Dual slider + number input for a single feature */
function FeatureSliderControl({
  label,
  description,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string;
  description: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (v: number) => void;
}) {
  const progressPercent = ((value - min) / (max - min)) * 100;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold" style={{ color: '#CBD5E1' }}>{label}</p>
          <p className="text-[10px]" style={{ color: '#64748B' }}>{description}</p>
        </div>
        <div className="flex items-center gap-1.5">
          <input
            type="number"
            value={value}
            min={min}
            max={max}
            step={step}
            onChange={(e) =>
              onChange(clampWithFallback(parseFloat(e.target.value), min, max, value))
            }
            className="w-20 text-right text-sm font-mono font-semibold rounded-md px-2 py-1.5 outline-none"
            style={{
              background: 'rgba(35,53,84,0.4)',
              border: '1px solid rgba(35,53,84,0.7)',
              color: '#10B981',
            }}
          />
          <span className="text-[10px] w-8" style={{ color: '#64748B' }}>{unit}</span>
        </div>
      </div>
      <div className="relative">
        <div className="h-1 rounded-full" style={{ background: 'rgba(35,53,84,0.8)' }}>
          <div
            className="h-full rounded-full transition-all duration-150"
            style={{
              width: `${progressPercent}%`,
              background: 'linear-gradient(90deg, #10B981 0%, #06B6D4 100%)',
            }}
          />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
          style={{ height: '16px', top: '-6px' }}
        />
      </div>
      <div className="flex justify-between text-[9px]" style={{ color: '#4B5563' }}>
        <span>{min} {unit}</span>
        <span>{max} {unit}</span>
      </div>
    </div>
  );
}

/** Toggle switch for optional override controls */
function OverrideToggle({
  label,
  enabled,
  onToggle,
  children,
}: {
  label: string;
  enabled: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="rounded-lg p-3 transition-all duration-200"
      style={{
        background: enabled ? 'rgba(16,185,129,0.06)' : 'rgba(22,31,48,0.5)',
        border: `1px solid ${enabled ? 'rgba(16,185,129,0.20)' : 'rgba(35,53,84,0.4)'}`,
      }}
    >
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-semibold" style={{ color: enabled ? '#10B981' : '#94A3B8' }}>{label}</p>
        <button
          onClick={onToggle}
          className="relative w-9 h-5 rounded-full transition-colors duration-200 focus:outline-none"
          style={{ background: enabled ? '#10B981' : 'rgba(35,53,84,0.8)' }}
          role="switch"
          aria-checked={enabled}
        >
          <span
            className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200"
            style={{ transform: enabled ? 'translateX(16px)' : 'translateX(0)' }}
          />
        </button>
      </div>
      {enabled && <div className="pt-1">{children}</div>}
    </div>
  );
}

export default function PredictionEngine() {
  const [propertyState, setPropertyState] = useState<PropertyInputState>(INITIAL_PROPERTY_STATE);

  const updateField = useCallback(
    <K extends keyof PropertyInputState>(field: K, value: PropertyInputState[K]) => {
      setPropertyState((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const estimatedSalePrice = computeEstimatedSalePrice(propertyState);
  const animatedDisplayPrice = useAnimatedPriceCounter(estimatedSalePrice);
  const contributions = computeFeatureContributions(propertyState, estimatedSalePrice);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
      {/* Left panel — inputs */}
      <div className="xl:col-span-2 space-y-4">
        <div className="glass-panel p-5">
          <div className="flex items-center gap-2 mb-4">
            <SlidersHorizontal size={15} style={{ color: '#10B981' }} />
            <h2 className="text-sm font-bold text-white">Feature Input Controls</h2>
          </div>

          <div className="space-y-5">
            <FeatureSliderControl
              label="Living Space Surface (GrLivArea)"
              description="Above-grade interior floor area"
              value={propertyState.aboveGradeLivingAreaSqFt}
              min={400}
              max={5000}
              step={10}
              unit="sq ft"
              onChange={(v) => updateField('aboveGradeLivingAreaSqFt', v)}
            />
            <FeatureSliderControl
              label="Upper Bedroom Count (BedroomAbvGr)"
              description="Bedrooms located above basement grade"
              value={propertyState.bedroomCountAboveGrade}
              min={0}
              max={6}
              step={1}
              unit="beds"
              onChange={(v) => updateField('bedroomCountAboveGrade', v)}
            />
            <FeatureSliderControl
              label="Total Bathroom Equivalents"
              description="FullBath + 0.5 × HalfBath"
              value={propertyState.totalBathroomEquivalents}
              min={1}
              max={4}
              step={0.5}
              unit="baths"
              onChange={(v) => updateField('totalBathroomEquivalents', v)}
            />
          </div>
        </div>

        {/* Override switches */}
        <div className="glass-panel p-5 space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <Info size={14} style={{ color: '#06B6D4' }} />
            <h2 className="text-sm font-bold text-white">Advanced Dataset Overrides</h2>
          </div>

          <OverrideToggle
            label="Overall Property Condition (1–10)"
            enabled={propertyState.applyQualityOverride}
            onToggle={() => updateField('applyQualityOverride', !propertyState.applyQualityOverride)}
          >
            <FeatureSliderControl
              label=""
              description=""
              value={propertyState.overallQualityRating}
              min={1}
              max={10}
              step={1}
              unit="/10"
              onChange={(v) => updateField('overallQualityRating', v)}
            />
          </OverrideToggle>

          <OverrideToggle
            label="Year Built Adjustment"
            enabled={propertyState.applyYearBuiltOverride}
            onToggle={() => updateField('applyYearBuiltOverride', !propertyState.applyYearBuiltOverride)}
          >
            <FeatureSliderControl
              label=""
              description=""
              value={propertyState.yearConstructed}
              min={1872}
              max={2010}
              step={1}
              unit="yr"
              onChange={(v) => updateField('yearConstructed', v)}
            />
          </OverrideToggle>
        </div>
      </div>

      {/* Right panel — inference output */}
      <div className="xl:col-span-3 space-y-4">
        {/* Estimated price display */}
        <div
          className="glass-panel p-6 relative overflow-hidden"
          style={{ boxShadow: '0 8px 40px rgba(16,185,129,0.10)' }}
        >
          <div
            className="absolute inset-0 opacity-5 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse 60% 50% at 50% 100%, #10B981 0%, transparent 70%)',
            }}
          />
          <div className="flex items-center gap-2 mb-2">
            <Calculator size={14} style={{ color: '#10B981' }} />
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#10B981' }}>
              OLS Inference Output
            </span>
          </div>
          <div className="flex items-end gap-3 mb-1">
            <span
              className="text-4xl font-black font-mono leading-none"
              style={{ color: '#10B981', textShadow: '0 0 30px rgba(16,185,129,0.4)' }}
            >
              {formatCurrencyUSD(animatedDisplayPrice)}
            </span>
            <span className="text-sm mb-1" style={{ color: '#94A3B8' }}>Estimated Sale Price</span>
          </div>
          <p className="text-xs font-mono" style={{ color: '#64748B' }}>
            SalePrice = 30,000 + (115 × GrLivArea) + (−8,500 × Bedrooms) + (22,000 × Baths)
          </p>
        </div>

        {/* Contribution breakdown bar */}
        <div className="glass-panel p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={14} style={{ color: '#06B6D4' }} />
            <h2 className="text-sm font-bold text-white">Feature Value Contribution Breakdown</h2>
          </div>

          <div className="space-y-3">
            {[
              {
                label: 'Living Area',
                fraction: contributions.livingAreaFraction,
                value: regressionCoefficients.livingAreaWeightPerSqFt * propertyState.aboveGradeLivingAreaSqFt,
                color: '#10B981',
              },
              {
                label: 'Bathroom Premium',
                fraction: contributions.bathroomFraction,
                value: regressionCoefficients.bathroomPremiumPerUnit * propertyState.totalBathroomEquivalents,
                color: '#06B6D4',
              },
              {
                label: 'Structural Baseline',
                fraction: contributions.structuralFraction,
                value: regressionCoefficients.intercept,
                color: '#A78BFA',
              },
            ].map(({ label, fraction, value, color }) => (
              <div key={label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color }} />
                    <span style={{ color: '#94A3B8' }}>{label}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[11px]" style={{ color }}>
                      {formatCurrencyUSD(Math.max(0, value))}
                    </span>
                    <span className="text-[10px] w-10 text-right font-mono" style={{ color: '#64748B' }}>
                      {fraction.toFixed(1)}%
                    </span>
                  </div>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(35,53,84,0.6)' }}>
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${fraction}%`,
                      background: `linear-gradient(90deg, ${color}CC 0%, ${color} 100%)`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Stacked contribution bar */}
          <div className="mt-4 h-4 rounded-full overflow-hidden flex" style={{ background: 'rgba(35,53,84,0.4)' }}>
            <div
              className="h-full transition-all duration-500"
              style={{ width: `${contributions.livingAreaFraction}%`, background: '#10B981' }}
            />
            <div
              className="h-full transition-all duration-500"
              style={{ width: `${contributions.bathroomFraction}%`, background: '#06B6D4' }}
            />
            <div
              className="h-full transition-all duration-500"
              style={{ width: `${contributions.structuralFraction}%`, background: '#A78BFA' }}
            />
          </div>
          <div className="flex justify-between mt-1 text-[9px]" style={{ color: '#4B5563' }}>
            <span>Living Area</span>
            <span>Bath Premium</span>
            <span>Baseline</span>
          </div>
        </div>

        {/* Formula explanation box */}
        <div
          className="rounded-lg p-4"
          style={{
            background: 'rgba(22,31,48,0.5)',
            border: '1px solid rgba(35,53,84,0.4)',
          }}
        >
          <div className="grid grid-cols-3 gap-3 text-center">
            {[
              { label: 'Living Area/sqft', value: '$115', note: 'per sq ft weight' },
              { label: 'Bedroom Penalty', value: '−$8,500', note: 'per bedroom unit' },
              { label: 'Bath Premium', value: '+$22,000', note: 'per bath equivalent' },
            ].map(({ label, value, note }) => (
              <div key={label} className="space-y-0.5">
                <p className="text-[9px]" style={{ color: '#64748B' }}>{label}</p>
                <p
                  className="text-sm font-bold font-mono"
                  style={{ color: value.startsWith('−') ? '#F43F5E' : '#10B981' }}
                >
                  {value}
                </p>
                <p className="text-[9px]" style={{ color: '#4B5563' }}>{note}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
