import { FlaskConical } from 'lucide-react';

interface PenaltyComparisonRow {
  homeValueUSD: number;
  tenPercentErrorUSD: number;
  linearErrorMagnitude: number;
  logRmseContribution: number;
  interpretationNote: string;
}

/**
 * Builds the comparison table demonstrating log-space equal penalization.
 * Shows that log(actual/predicted) treats a 10% error as equivalent regardless
 * of the underlying property value magnitude.
 */
function buildPenaltyComparisonTable(): PenaltyComparisonRow[] {
  const propertyValues = [50_000, 100_000, 200_000, 350_000, 500_000];
  const errorFraction = 0.10;

  return propertyValues.map((homeValue) => {
    const predictedWithTenPctError = homeValue * (1 + errorFraction);
    const linearError = predictedWithTenPctError - homeValue;
    const logRmse = Math.log(predictedWithTenPctError) - Math.log(homeValue);

    return {
      homeValueUSD: homeValue,
      tenPercentErrorUSD: linearError,
      linearErrorMagnitude: linearError,
      logRmseContribution: logRmse,
      interpretationNote:
        homeValue <= 100_000
          ? 'Starter home — linear penalty appears small but log penalty is equal'
          : homeValue >= 400_000
          ? 'Luxury estate — linear penalty is 10× larger, log penalty remains constant'
          : 'Mid-market — transitional linear vs. log divergence',
    };
  });
}

const penaltyRows = buildPenaltyComparisonTable();

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export default function MetricExplainer() {
  return (
    <div className="space-y-5">
      {/* Title panel */}
      <div className="glass-panel p-5">
        <div className="flex items-center gap-3 mb-4">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'rgba(245,158,11,0.10)', border: '1px solid rgba(245,158,11,0.25)' }}
          >
            <FlaskConical size={18} style={{ color: '#F59E0B' }} />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Kaggle Log-RMSE Scoring Mechanics</h2>
            <p className="text-xs mt-0.5" style={{ color: '#94A3B8' }}>
              Why logarithmic error metrics outperform standard RMSE for real estate valuation
            </p>
          </div>
        </div>

        {/* Mathematical formula breakdown */}
        <div className="space-y-4">
          {/* Formula 1: Log-RMSE definition */}
          <div
            className="rounded-xl p-4"
            style={{ background: 'rgba(22,31,48,0.7)', border: '1px solid rgba(35,53,84,0.5)' }}
          >
            <p className="text-[10px] font-semibold uppercase tracking-wider mb-3" style={{ color: '#F59E0B' }}>
              Competition Evaluation Metric
            </p>
            <div
              className="rounded-lg p-4 text-center font-mono text-sm"
              style={{ background: 'rgba(11,15,25,0.8)', border: '1px solid rgba(35,53,84,0.4)', color: '#CBD5E1' }}
            >
              <p className="text-base">
                <span style={{ color: '#F59E0B' }}>RMSLE</span> = √( (1/n) ×{' '}
                <span style={{ color: '#06B6D4' }}>Σ</span>
                <sub style={{ color: '#64748B' }}>i=1</sub>
                <sup style={{ color: '#64748B' }}>n</sup> [ ln(
                <span style={{ color: '#10B981' }}>Predicted</span>
                <sub style={{ color: '#64748B' }}>i</sub> + 1) − ln(
                <span style={{ color: '#A78BFA' }}>Actual</span>
                <sub style={{ color: '#64748B' }}>i</sub> + 1) ]² )
              </p>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {[
                {
                  term: 'ln(Predicted + 1)',
                  explanation: 'Log-transform of the model output suppresses extreme right-tail outliers in luxury price segments.',
                  color: '#10B981',
                },
                {
                  term: 'ln(Actual + 1)',
                  explanation: 'Log-transform of the ground truth aligns the error space with percentage deviations rather than dollar magnitudes.',
                  color: '#A78BFA',
                },
                {
                  term: '[ Δln ]²',
                  explanation: 'Squaring penalizes large errors more than small ones, pushing models to avoid catastrophic outlier misses.',
                  color: '#F59E0B',
                },
                {
                  term: '√( mean )',
                  explanation: 'Square root restores the metric to the same log-scale units as the individual error terms for interpretability.',
                  color: '#06B6D4',
                },
              ].map(({ term, explanation, color }) => (
                <div
                  key={term}
                  className="rounded-lg p-3"
                  style={{ background: 'rgba(11,15,25,0.6)', border: '1px solid rgba(35,53,84,0.3)' }}
                >
                  <p className="text-xs font-mono font-semibold mb-1" style={{ color }}>{term}</p>
                  <p className="text-[10px] leading-relaxed" style={{ color: '#94A3B8' }}>{explanation}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Why not standard RMSE? */}
          <div
            className="rounded-xl p-4"
            style={{ background: 'rgba(22,31,48,0.7)', border: '1px solid rgba(35,53,84,0.5)' }}
          >
            <p className="text-[10px] font-semibold uppercase tracking-wider mb-3" style={{ color: '#F43F5E' }}>
              Why Standard RMSE Fails for Real Estate Data
            </p>
            <div className="space-y-2">
              {[
                {
                  issue: 'Scale Sensitivity',
                  detail:
                    'A $5,000 error on a $50k starter home (10%) and a $5,000 error on a $500k estate (1%) receive identical RMSE penalties — despite being economically ten times more severe on the starter home.',
                },
                {
                  issue: 'Outlier Domination',
                  detail:
                    'A single $300k luxury-tier miss inflates RMSE by the same magnitude as 3,600 modest $5k errors. The aggregate metric becomes dominated by the luxury segment irrespective of overall model quality.',
                },
                {
                  issue: 'Right-Skewed Distributions',
                  detail:
                    'Ames SalePrice has a rightward skew (skewness ≈ 1.88). RMSE minimisation under skewed distributions biases the model toward over-predicting in the low-value tier to compensate for large high-value residuals.',
                },
              ].map(({ issue, detail }) => (
                <div key={issue} className="flex gap-3">
                  <span
                    className="mt-0.5 w-1.5 h-1.5 rounded-full flex-shrink-0"
                    style={{ background: '#F43F5E', marginTop: '5px' }}
                  />
                  <div>
                    <p className="text-xs font-semibold" style={{ color: '#CBD5E1' }}>{issue}</p>
                    <p className="text-[11px] mt-0.5 leading-relaxed" style={{ color: '#94A3B8' }}>{detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Equal penalization table */}
      <div className="glass-panel p-5">
        <p className="text-sm font-bold text-white mb-1">
          Log-Space Equal Penalization: 10% Error Across Property Value Tiers
        </p>
        <p className="text-xs mb-4" style={{ color: '#94A3B8' }}>
          Demonstrates that RMSLE penalizes a 10% estimation error identically whether applied to a $50k starter home or a $500k estate. 
          Standard RMSE penalizes the $500k estate case <strong style={{ color: '#F43F5E' }}>10× more heavily</strong>.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(35,53,84,0.6)' }}>
                {['Property Value', '10% Error ($)', 'Linear RMSE Δ', 'Log-RMSE Δ (RMSLE)', 'Assessment'].map(
                  (heading) => (
                    <th
                      key={heading}
                      className="text-left pb-2 pr-4 font-semibold text-[10px] uppercase tracking-wider"
                      style={{ color: '#64748B' }}
                    >
                      {heading}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {penaltyRows.map((row, rowIndex) => (
                <tr
                  key={row.homeValueUSD}
                  className="transition-colors duration-100 hover:bg-white/[0.02]"
                  style={{ borderBottom: '1px solid rgba(35,53,84,0.25)' }}
                >
                  <td className="py-2.5 pr-4 font-mono font-semibold" style={{ color: '#CBD5E1' }}>
                    {usdFormatter.format(row.homeValueUSD)}
                  </td>
                  <td className="py-2.5 pr-4 font-mono" style={{ color: '#F59E0B' }}>
                    +{usdFormatter.format(row.tenPercentErrorUSD)}
                  </td>
                  <td className="py-2.5 pr-4">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 rounded-full flex-shrink-0" style={{
                        background: '#F43F5E',
                        width: `${(row.linearErrorMagnitude / 50000) * 60}px`,
                        minWidth: '4px',
                      }} />
                      <span className="font-mono text-[10px]" style={{ color: '#F43F5E' }}>
                        {usdFormatter.format(Math.round(row.linearErrorMagnitude))}
                      </span>
                    </div>
                  </td>
                  <td className="py-2.5 pr-4">
                    <div className="flex items-center gap-2">
                      <div
                        className="h-1.5 rounded-full"
                        style={{ background: '#10B981', width: `${row.logRmseContribution * 600}px`, minWidth: '4px' }}
                      />
                      <span className="font-mono text-[10px]" style={{ color: '#10B981' }}>
                        {row.logRmseContribution.toFixed(5)}
                      </span>
                    </div>
                  </td>
                  <td className="py-2.5" style={{ color: '#64748B' }}>
                    <span className="text-[10px] leading-relaxed">
                      {rowIndex === 0 && (
                        <span
                          className="px-1.5 py-0.5 rounded text-[9px] font-semibold"
                          style={{ background: 'rgba(16,185,129,0.12)', color: '#10B981' }}
                        >
                          Log-penalized fairly
                        </span>
                      )}
                      {rowIndex === penaltyRows.length - 1 && (
                        <span
                          className="px-1.5 py-0.5 rounded text-[9px] font-semibold"
                          style={{ background: 'rgba(244,63,94,0.12)', color: '#F43F5E' }}
                        >
                          RMSE over-penalized
                        </span>
                      )}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Key insight callout */}
        <div
          className="mt-4 rounded-lg px-4 py-3"
          style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.18)' }}
        >
          <p className="text-xs leading-relaxed" style={{ color: '#94A3B8' }}>
            <strong style={{ color: '#10B981' }}>Key Insight:</strong> The RMSLE column shows a
            constant value of{' '}
            <span className="font-mono" style={{ color: '#10B981' }}>~0.09531</span> across all five
            property tiers — confirming that a 10% overestimate is penalized with equal mathematical weight
            whether the property sells for $50,000 or $500,000. Standard RMSE assigns a{' '}
            <span style={{ color: '#F43F5E' }}>10× larger penalty</span> to the luxury estate, which causes
            baseline linear models to sacrifice accuracy on affordable housing to minimize their luxury-tier
            dollar residuals.
          </p>
        </div>
      </div>

      {/* Score interpretation guide */}
      <div className="glass-panel p-5">
        <p className="text-sm font-bold text-white mb-3">Competition Score Interpretation Guide</p>
        <div className="space-y-2">
          {[
            { band: '> 0.20', tier: 'Baseline Naive', description: 'Mean-only or single-feature models', color: '#F43F5E' },
            { band: '0.16 – 0.20', tier: 'Simple Linear', description: 'Basic multi-variable OLS without feature engineering', color: '#F59E0B' },
            { band: '0.13 – 0.16', tier: 'Optimised Linear', description: 'Regularised regression with log-target transformation', color: '#06B6D4' },
            { band: '0.11 – 0.13', tier: 'Tree Ensembles', description: 'Random Forest / XGBoost with hyperparameter tuning', color: '#10B981' },
            { band: '< 0.11', tier: 'Elite Stacking', description: 'Blended ensemble (XGBoost + LightGBM + Neural networks)', color: '#A78BFA' },
          ].map(({ band, tier, description, color }) => (
            <div
              key={band}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5"
              style={{ background: 'rgba(22,31,48,0.5)', border: '1px solid rgba(35,53,84,0.35)' }}
            >
              <span className="font-mono text-xs w-24 flex-shrink-0" style={{ color }}>
                {band}
              </span>
              <span
                className="text-[10px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0"
                style={{ background: `${color}14`, color }}
              >
                {tier}
              </span>
              <span className="text-[11px]" style={{ color: '#94A3B8' }}>{description}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
