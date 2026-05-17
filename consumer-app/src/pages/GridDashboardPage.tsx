import { GridNavigation } from '../components/GridNavigation';
import { GridManagementDashboard } from '../components/GridManagementDashboard';
import '../styles/grid-dashboard.css';

export function GridDashboardPage() {
  return (
    <div className="grid-page-root">
      <GridNavigation />
      <GridManagementDashboard />
    </div>
  );
}
