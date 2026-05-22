import { GridNavigation } from '../components/GridNavigation';
import { GridManagementDashboard } from '../components/GridManagementDashboard';
import { GridAnalyticsChat } from '../components/GridAnalyticsChat';
import '../styles/grid-dashboard.css';

export function GridDashboardPage() {
  return (
    <div className="grid-page-root">
      <GridNavigation />
      <GridManagementDashboard />
      <GridAnalyticsChat />
    </div>
  );
}
