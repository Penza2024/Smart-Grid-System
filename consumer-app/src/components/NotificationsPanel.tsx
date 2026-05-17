
import type { GridAlert } from '../types/gridMetrics';

interface NotificationsPanelProps {
  alerts: GridAlert[];
}

const SEV_STYLE: Record<string, { bg: string; border: string; color: string; dot: string }> = {
  critical: { bg:'#fef2f2', border:'#fecaca', color:'#991b1b', dot:'#ef4444' },
  warning:  { bg:'#fffbeb', border:'#fde68a', color:'#92400e', dot:'#f59e0b' },
  info:     { bg:'#eff6ff', border:'#bfdbfe', color:'#1e40af', dot:'#3b82f6' },
};

function SevDot({ color }: { color: string }) {
  return (
    <span style={{
      display:'inline-block', width:8, height:8, borderRadius:'50%',
      background:color, marginRight:6, flexShrink:0,
    }} aria-hidden="true" />
  );
}

export function NotificationsPanel({ alerts }: NotificationsPanelProps) {
  if (alerts.length === 0) {
    return (
      <div className="notifications-panel">
        <h2>System Alerts</h2>
        <div className="no-alerts" style={{ padding:'24px', textAlign:'center', color:'#6b7280', background:'#f9fafb', borderRadius:10 }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" style={{ marginBottom:8 }} aria-hidden="true">
            <circle cx="12" cy="12" r="10" stroke="#10b981" strokeWidth="2"/>
            <path d="M8 12l3 3 5-5" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <p>No active alerts. System operating normally.</p>
        </div>
      </div>
    );
  }

  const grouped = { critical: [] as GridAlert[], warning: [] as GridAlert[], info: [] as GridAlert[] };
  for (const a of alerts) {
    const sev = (a.severity in grouped ? a.severity : 'info') as keyof typeof grouped;
    grouped[sev].push(a);
  }

  return (
    <div className="notifications-panel">
      <h2>System Alerts <span style={{ fontSize:13, fontWeight:400, color:'#6b7280' }}>({alerts.length} active)</span></h2>

      {(['critical','warning','info'] as const).map(sev => {
        if (!grouped[sev].length) return null;
        const st = SEV_STYLE[sev];
        return (
          <div key={sev} style={{ marginBottom:16 }}>
            <h3 style={{ fontSize:13, fontWeight:700, textTransform:'uppercase', letterSpacing:'.5px', color: st.color, marginBottom:8, display:'flex', alignItems:'center' }}>
              <SevDot color={st.dot} />{sev} ({grouped[sev].length})
            </h3>
            <div className="alerts-list">
              {grouped[sev].map(alert => (
                <div
                  key={alert.id}
                  style={{ background: st.bg, border:`1px solid ${st.border}`, borderRadius:10, padding:'14px 16px', marginBottom:10 }}
                >
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:6 }}>
                    <h4 style={{ margin:0, fontSize:14, fontWeight:700, color: st.color }}>{alert.title}</h4>
                    <span style={{ fontSize:11, color:'#6b7280', whiteSpace:'nowrap', marginLeft:12 }}>
                      {new Date(alert.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p style={{ margin:'0 0 6px', fontSize:13, color:'#374151' }}>{alert.message}</p>
                  {alert.affectedArea && (
                    <p style={{ margin:'0 0 4px', fontSize:12, color:'#6b7280' }}>Area: {alert.affectedArea}</p>
                  )}
                  <div style={{ fontSize:12, background:'rgba(0,0,0,.04)', borderRadius:6, padding:'6px 10px', color:'#374151' }}>
                    <strong>Action: </strong>{alert.recommendedAction}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
