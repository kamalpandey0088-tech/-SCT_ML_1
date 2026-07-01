import { useDashboardNav } from '../App';
import KPIMetrics from './KPIMetrics';
import PredictionEngine from './PredictionEngine';
import FeatureEngineering from './FeatureEngineering';
import DataVisualization from './DataVisualization';
import MetricExplainer from './MetricExplainer';
import KaggleExporter from './KaggleExporter';

/**
 * Routes the active dashboard view to the appropriate module.
 * The KPI telemetry strip renders above all views as a persistent summary anchor.
 */
export default function MainContentRouter() {
  const { activeView } = useDashboardNav();

  return (
    <div className="p-5 lg:p-6 max-w-7xl mx-auto space-y-6">
      {/* Persistent header */}
      <PageHeader />

      {/* Telemetry strip — always visible */}
      <KPIMetrics />

      {/* View-specific panels */}
      {activeView === 'prediction-engine' && <PredictionEngine />}
      {activeView === 'feature-engineering' && <FeatureEngineering />}
      {activeView === 'exploratory-analysis' && <DataVisualization />}
      {activeView === 'metric-laboratory' && <MetricExplainer />}
      {activeView === 'model-benchmarks' && <KaggleExporter />}
    </div>
  );
}

function PageHeader() {
  const { activeView } = useDashboardNav();

  const viewMetadata: Record<string, { heading: string; description: string }> = {
    'prediction-engine': {
      heading: 'Predictive Engine Workspace',
      description: 'Multi-variable OLS regression inference — Ames Housing Dataset',
    },
    'feature-engineering': {
      heading: 'Feature Engineering Sandbox',
      description: 'Interaction terms, polynomial expansions, and log transformations',
    },
    'exploratory-analysis': {
      heading: 'Exploratory Data Analysis Suite',
      description: 'Bivariate distributions, regression vectors, and residual diagnostics',
    },
    'metric-laboratory': {
      heading: 'Kaggle Metric Laboratory',
      description: 'Log-RMSE scoring mechanics and real estate valuation theory',
    },
    'model-benchmarks': {
      heading: 'Advanced Model Benchmarks & Submission',
      description: 'Algorithm comparison dashboard and Kaggle CSV exporter',
    },
  };

  const { heading, description } = viewMetadata[activeView];

  return (
    <div className="flex items-start justify-between flex-wrap gap-3">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span
            className="text-[10px] font-bold tracking-[0.15em] uppercase px-2 py-0.5 rounded"
            style={{ color: '#10B981', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}
          >
            Live Dashboard
          </span>
          <span
            className="text-[10px] font-mono px-2 py-0.5 rounded"
            style={{ color: '#64748B', background: 'rgba(35,53,84,0.3)' }}
          >
            Dean De Cock · Ames, Iowa · 2011
          </span>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">{heading}</h1>
        <p className="text-sm mt-1" style={{ color: '#94A3B8' }}>{description}</p>
      </div>
      <div
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono"
        style={{
          background: 'rgba(22,31,48,0.7)',
          border: '1px solid rgba(35,53,84,0.5)',
          color: '#64748B',
        }}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] pulse-emerald" />
        <span>Model Online</span>
      </div>
    </div>
  );
}
