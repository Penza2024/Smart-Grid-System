import type { GridAlert } from '../types/gridMetrics';
import '../styles/grid-notifications.css';

interface Props { alerts: GridAlert[]; }

export function GridNotificationsPanel({ alerts }: Props) {
  return (
    <div className="notifications-panel">
      <h2>System Alerts</h2>
      {alerts.length === 0 ? (
        <div className="no-alerts">
          <p>No active alerts. System operating normally.</p>
        </div>
      ) : (
        <div className="alerts-list">
          {alerts.map((alert) => (
            <div key={alert.id} className={`alert-item alert-${alert.severity}`}>
              <div className="alert-header">
                <h3>{alert.title}</h3>
                <span className="alert-type">{alert.type}</span>
              </div>
              <p className="alert-message">{alert.message}</p>
              {alert.affectedArea && (
                <p className="alert-area">Affected Area: {alert.affectedArea}</p>
              )}
              <div className="alert-action">
                <strong>Recommended Action:</strong>
                <p>{alert.recommendedAction}</p>
              </div>
              <div className="alert-timestamp">
                {new Date(alert.timestamp).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
