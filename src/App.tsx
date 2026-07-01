import { useState, createContext, useContext } from 'react';
import Layout from './components/Layout';

export type ActiveDashboardView =
  | 'prediction-engine'
  | 'feature-engineering'
  | 'exploratory-analysis'
  | 'metric-laboratory'
  | 'model-benchmarks';

interface DashboardNavigationContext {
  activeView: ActiveDashboardView;
  navigateTo: (target: ActiveDashboardView) => void;
}

export const DashboardNavContext = createContext<DashboardNavigationContext>({
  activeView: 'prediction-engine',
  navigateTo: () => {},
});

export const useDashboardNav = () => useContext(DashboardNavContext);

export default function App() {
  const [activeView, setActiveView] = useState<ActiveDashboardView>('prediction-engine');

  return (
    <DashboardNavContext.Provider value={{ activeView, navigateTo: setActiveView }}>
      <Layout />
    </DashboardNavContext.Provider>
  );
}
