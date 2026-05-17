import { useState } from 'react';
import { GridNavigation } from '../components/GridNavigation';
import { GridManagementDashboard } from '../components/GridManagementDashboard';
import { UtilityDashboard } from '../components/UtilityDashboard';
import '../styles/grid-dashboard.css';

type View = 'grid' | 'utility';

export function GridDashboardPage() {
  const [view, setView] = useState<View>('grid');

  return (
    <div className="grid-page-root">
      <GridNavigation currentView={view} onViewChange={setView} />
      {view === 'grid' ? <GridManagementDashboard /> : <UtilityDashboard />}
    </div>
  );
}
