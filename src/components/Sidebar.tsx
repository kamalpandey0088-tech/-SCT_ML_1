import {
  Brain,
  Layers,
  BarChart2,
  FlaskConical,
  GitCompare,
  Home,
  User,
  ChevronRight,
} from 'lucide-react';
import { type ActiveDashboardView, useDashboardNav } from '../App';

interface NavigationTabDefinition {
  viewKey: ActiveDashboardView;
  icon: React.ElementType;
  primaryLabel: string;
  subLabel: string;
}

const navigationTabs: NavigationTabDefinition[] = [
  {
    viewKey: 'prediction-engine',
    icon: Brain,
    primaryLabel: 'Predictive Engine',
    subLabel: 'Workspace',
  },
  {
    viewKey: 'feature-engineering',
    icon: Layers,
    primaryLabel: 'Feature Engineering',
    subLabel: 'Sandbox',
  },
  {
    viewKey: 'exploratory-analysis',
    icon: BarChart2,
    primaryLabel: 'Exploratory Data',
    subLabel: 'Analysis Suite',
  },
  {
    viewKey: 'metric-laboratory',
    icon: FlaskConical,
    primaryLabel: 'Kaggle Metric',
    subLabel: 'Laboratory',
  },
  {
    viewKey: 'model-benchmarks',
    icon: GitCompare,
    primaryLabel: 'Model Benchmarks',
    subLabel: '& Submission',
  },
];

/**
 * Abstract vector logo mark — a stylised house outline constructed from pure SVG paths.
 */
function BrandLogoMark() {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="34" height="34" rx="8" fill="rgba(16,185,129,0.12)" />
      <path d="M17 5L5 16H8V28H15V21H19V28H26V16H29L17 5Z" stroke="#10B981" strokeWidth="1.6" strokeLinejoin="round" fill="none" />
      <path d="M13 28V23C13 22.4 13.4 22 14 22H20C20.6 22 21 22.4 21 23V28" stroke="#06B6D4" strokeWidth="1.4" strokeLinejoin="round" fill="none" />
      <circle cx="17" cy="14" r="2" fill="#10B981" opacity="0.8" />
    </svg>
  );
}

export default function Sidebar() {
  const { activeView, navigateTo } = useDashboardNav();

  return (
    <aside
      className="flex flex-col h-full border-r"
      style={{
        background: 'rgba(11, 15, 25, 0.95)',
        borderColor: 'rgba(35, 53, 84, 0.50)',
        backdropFilter: 'blur(20px)',
      }}
    >
      {/* ── Brand header ── */}
      <div className="px-4 pt-5 pb-4" style={{ borderBottom: '1px solid rgba(35,53,84,0.4)' }}>
        <div className="flex items-center gap-3 mb-3">
          <BrandLogoMark />
          <div className="min-w-0">
            <p className="text-sm font-bold text-white leading-tight tracking-tight">
              Ames Predictive Intel
            </p>
            <p style={{ color: '#94A3B8' }} className="text-[10px] leading-tight mt-0.5">
              Housing Analytics Platform
            </p>
          </div>
        </div>
        {/* SkillCraft badge */}
        <div
          className="flex items-center gap-2 rounded-md px-2.5 py-1.5"
          style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.20)' }}
        >
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#10B981] pulse-emerald" />
          <span className="text-[10px] font-semibold tracking-wider" style={{ color: '#10B981' }}>
            SKILLCRAFT ML TASK 01
          </span>
        </div>
      </div>

      {/* ── Navigation tabs ── */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="text-[9px] font-semibold tracking-[0.15em] uppercase px-2 mb-3" style={{ color: '#64748B' }}>
          System Views
        </p>
        {navigationTabs.map(({ viewKey, icon: IconComponent, primaryLabel, subLabel }) => {
          const isCurrentlyActive = activeView === viewKey;
          return (
            <button
              key={viewKey}
              onClick={() => navigateTo(viewKey)}
              className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-all duration-200 group"
              style={{
                background: isCurrentlyActive
                  ? 'rgba(16,185,129,0.12)'
                  : 'transparent',
                border: isCurrentlyActive
                  ? '1px solid rgba(16,185,129,0.25)'
                  : '1px solid transparent',
              }}
            >
              <IconComponent
                size={16}
                style={{ color: isCurrentlyActive ? '#10B981' : '#64748B', flexShrink: 0 }}
                className="transition-colors duration-200 group-hover:text-[#94A3B8]"
              />
              <div className="flex-1 min-w-0">
                <p
                  className="text-[11px] font-semibold leading-tight truncate"
                  style={{ color: isCurrentlyActive ? '#10B981' : '#94A3B8' }}
                >
                  {primaryLabel}
                </p>
                <p className="text-[9px] leading-tight mt-0.5 truncate" style={{ color: '#4B5563' }}>
                  {subLabel}
                </p>
              </div>
              {isCurrentlyActive && (
                <ChevronRight size={12} style={{ color: '#10B981', flexShrink: 0 }} />
              )}
            </button>
          );
        })}
      </nav>

      {/* ── Dataset quick-ref strip ── */}
      <div className="px-3 pb-3" style={{ borderTop: '1px solid rgba(35,53,84,0.4)', paddingTop: '12px' }}>
        <div
          className="rounded-lg px-3 py-2.5 space-y-1.5"
          style={{ background: 'rgba(22,31,48,0.6)', border: '1px solid rgba(35,53,84,0.4)' }}
        >
          <div className="flex items-center gap-2 mb-1">
            <Home size={11} style={{ color: '#06B6D4' }} />
            <span className="text-[9px] font-semibold tracking-wider" style={{ color: '#06B6D4' }}>
              DATASET VITALS
            </span>
          </div>
          {[
            { label: 'Training Records', value: '1,460' },
            { label: 'Explanatory Features', value: '79' },
            { label: 'Competition Log-RMSE', value: '0.124' },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between items-center">
              <span className="text-[9px]" style={{ color: '#64748B' }}>{label}</span>
              <span className="text-[9px] font-semibold font-mono" style={{ color: '#CBD5E1' }}>{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── User profile card ── */}
      <div className="px-3 pb-4" style={{ borderTop: '1px solid rgba(35,53,84,0.4)', paddingTop: '12px' }}>
        <div
          className="rounded-lg px-3 py-3"
          style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)' }}
        >
          <div className="flex items-start gap-2.5">
            {/* Avatar initials circle */}
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold"
              style={{ background: 'linear-gradient(135deg, #10B981 0%, #06B6D4 100%)', color: '#0B0F19' }}
            >
              KP
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <p className="text-[11px] font-semibold text-white leading-tight">Kamal Pandey</p>
              </div>
              <p className="text-[9px] leading-tight mt-0.5 truncate" style={{ color: '#64748B' }}>
                kamalpandey0088@gmail.com
              </p>
              {/* Pulsing status badge */}
              <div className="flex items-center gap-1.5 mt-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] pulse-emerald flex-shrink-0" />
                <span className="text-[8px] font-bold tracking-widest uppercase" style={{ color: '#10B981' }}>
                  Intern Status: Active
                </span>
              </div>
            </div>
          </div>
          <div
            className="flex items-center gap-1.5 mt-2.5 pt-2"
            style={{ borderTop: '1px solid rgba(16,185,129,0.12)' }}
          >
            <User size={9} style={{ color: '#64748B' }} />
            <span className="text-[8px]" style={{ color: '#64748B' }}>SkillCraft Technology · ML Division</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
