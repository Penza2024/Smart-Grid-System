import { useEffect, useState, useCallback, useRef } from 'react';
import {
  AreaChart, Area, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, ReferenceLine,
} from 'recharts';
import { gridAnalyticsService } from '../services/gridAnalyticsService';
import { utilityAnalyticsService } from '../services/utilityAnalyticsService';
import type {
  GridHealthMetrics, RenewableIntegration, PricingStrategy, CustomerConsumptionSummary,
} from '../services/utilityAnalyticsService';
import { supabase } from '../lib/supabaseClient';
import { InteractiveMap } from './InteractiveMap';
import { RackMeterDetails } from './RackMeterDetails';
import { NotificationsPanel } from './NotificationsPanel';
import { CSVExport } from './CSVExport';
import type {
  GridMetrics, LocationCluster, DemandForecast as DemandForecastType,
  GridAlert, DeviceFeatures, DeviceConfig, AdminNotification,
} from '../types/gridMetrics';
import '../styles/grid-dashboard.css';

interface UtilityData {
  metrics: { gridHealth: number; forecastAccuracy: number; renewablePercentage: number; capacityUtilization: number; unresolvedAnomalies: number; recentPeakEvents: number };
  gridHealth: GridHealthMetrics[];
  anomalyTrends: { type: string; count: number; severity: string }[];
  renewable: RenewableIntegration[];
  topConsumers: CustomerConsumptionSummary[];
  pricingStrategies: PricingStrategy[];
}

/* ── Utility sub-components ───────────────────────────────────────────── */

function QBadge({ quality }: { quality: string }) {
  const palette: Record<string, { color: string; bg: string }> = {
    good:     { color: '#15803d', bg: '#dcfce7' },
    stable:   { color: '#15803d', bg: '#dcfce7' },
    online:   { color: '#15803d', bg: '#dcfce7' },
    fair:     { color: '#b45309', bg: '#fef3c7' },
    warning:  { color: '#b45309', bg: '#fef3c7' },
    poor:     { color: '#dc2626', bg: '#fee2e2' },
    critical: { color: '#dc2626', bg: '#fee2e2' },
    offline:  { color: '#dc2626', bg: '#fee2e2' },
    info:     { color: '#1d4ed8', bg: '#dbeafe' },
  };
  const { color, bg } = palette[quality] ?? { color: '#6b7280', bg: '#f3f4f6' };
  return (
    <span className="gmd-qbadge" style={{ color, background: bg }}>
      {quality}
    </span>
  );
}

function Skeleton({ h = 80, w = '100%' }: { h?: number; w?: string | number }) {
  return <div className="gmd-skeleton" style={{ height: h, width: w }} />;
}

const EMPTY_ICONS: Record<string, JSX.Element> = {
  device: (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2" y="7" width="20" height="14" rx="2" stroke="#9ca3af" strokeWidth="1.5"/>
      <path d="M8 7V5a4 4 0 018 0v2" stroke="#9ca3af" strokeWidth="1.5"/>
      <circle cx="12" cy="14" r="2" stroke="#9ca3af" strokeWidth="1.5"/>
    </svg>
  ),
  history: (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="#9ca3af" strokeWidth="1.5"/>
      <path d="M12 7v5l3 3" stroke="#9ca3af" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
  chart: (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="12" width="4" height="9" rx="1" stroke="#9ca3af" strokeWidth="1.5"/>
      <rect x="10" y="7"  width="4" height="14" rx="1" stroke="#9ca3af" strokeWidth="1.5"/>
      <rect x="17" y="3"  width="4" height="18" rx="1" stroke="#9ca3af" strokeWidth="1.5"/>
    </svg>
  ),
};

function EmptyState({ icon, title, sub }: { icon: keyof typeof EMPTY_ICONS; title: string; sub?: string }) {
  return (
    <div className="gmd-empty">
      <span className="gmd-empty-icon">{EMPTY_ICONS[icon]}</span>
      <strong>{title}</strong>
      {sub && <span>{sub}</span>}
    </div>
  );
}

interface Toast { id: string; title: string; message: string; severity: string }
function ToastStack({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: string) => void }) {
  const border: Record<string, string> = { critical: '#dc2626', warning: '#d97706', info: '#0066cc' };
  return (
    <div style={{ position: 'fixed', top: 80, right: 24, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 10 }}>
      {toasts.map(t => (
        <div key={t.id} className="gmd-toast" style={{ borderLeftColor: border[t.severity] ?? '#0066cc' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <strong style={{ fontSize: 13 }}>{t.title}</strong>
            <button onClick={() => onDismiss(t.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: '#9ca3af', lineHeight: 1 }} aria-label="Dismiss notification">×</button>
          </div>
          <p style={{ margin: 0, fontSize: 12, color: '#374151' }}>{t.message}</p>
        </div>
      ))}
    </div>
  );
}

/* ── SVG icons for sidebar navigation ────────────────────────────────── */
function NavIcon({ id }: { id: string }) {
  const icons: Record<string, JSX.Element> = {
    overview: (
      <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path d="M2 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1H3a1 1 0 01-1-1V4zm6-3a1 1 0 011-1h2a1 1 0 011 1v15a1 1 0 01-1 1H9a1 1 0 01-1-1V1zm6 8a1 1 0 011-1h2a1 1 0 011 1v7a1 1 0 01-1 1h-2a1 1 0 01-1-1V9z" />
      </svg>
    ),
    map: (
      <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
      </svg>
    ),
    history: (
      <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
      </svg>
    ),
    analytics: (
      <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zm6-4a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zm6-3a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
      </svg>
    ),
    settings: (
      <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
      </svg>
    ),
    alerts: (
      <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zm0 16a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
      </svg>
    ),
    utility: (
      <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
      </svg>
    ),
  };
  return <span className="gmd-nav-icon">{icons[id] ?? null}</span>;
}

/* ── Types ────────────────────────────────────────────────────────────── */
type Tab  = 'overview' | 'map' | 'history' | 'analytics' | 'settings' | 'alerts' | 'utility';
type Range = 24 | 168 | 720;

/* ────────────────────────────────────────────────────────────────────── */
export function GridManagementDashboard() {
  /* ── State (unchanged from original) ─── */
  const [gridMetrics,    setGridMetrics]    = useState<GridMetrics | null>(null);
  const [clusters,       setClusters]       = useState<LocationCluster[]>([]);
  const [forecast,       setForecast]       = useState<DemandForecastType[]>([]);
  const [alerts,         setAlerts]         = useState<GridAlert[]>([]);
  const [features,       setFeatures]       = useState<DeviceFeatures[]>([]);
  const [deviceConfigs,  setDeviceConfigs]  = useState<DeviceConfig[]>([]);
  const [notifications,  setNotifications]  = useState<AdminNotification[]>([]);
  const [historyData,    setHistoryData]    = useState<{ time: string; ts: number; power: number; voltage: number; energy: number; cost: number }[]>([]);
  const [loading,        setLoading]        = useState(true);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [selectedCluster,setSelectedCluster]= useState<LocationCluster | null>(null);
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null);
  const [activeTab,      setActiveTab]      = useState<Tab>('overview');
  const [histRange,      setHistRange]      = useState<Range>(24);
  const [histDevice,     setHistDevice]     = useState<string>('');
  const [toasts,         setToasts]         = useState<Toast[]>([]);
  const [lastReadingTs,  setLastReadingTs]  = useState<string>('');
  const [isLive,         setIsLive]         = useState(false);
  const [configDeviceId, setConfigDeviceId] = useState('');
  const [configPrice,    setConfigPrice]    = useState('');
  const [configMaxPower, setConfigMaxPower] = useState('');
  const [savingConfig,   setSavingConfig]   = useState(false);
  const [configSaved,    setConfigSaved]    = useState(false);
  const [notifTitle,     setNotifTitle]     = useState('');
  const [notifMessage,   setNotifMessage]   = useState('');
  const [notifSeverity,  setNotifSeverity]  = useState<'info' | 'warning' | 'critical'>('info');
  const [notifTarget,    setNotifTarget]    = useState('');
  const [notifExpiry,    setNotifExpiry]    = useState('');
  const [sendingNotif,   setSendingNotif]   = useState(false);
  const liveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [utilityData,    setUtilityData]    = useState<UtilityData | null>(null);
  const [utilityLoading, setUtilityLoading] = useState(false);

  /* ── Data fetching (unchanged) ─── */
  const fetchAll = useCallback(async () => {
    const [m, c, f, , a, feat, cfg, notifs] = await Promise.allSettled([
      gridAnalyticsService.getGridMetrics(),
      gridAnalyticsService.getLocationClusters(),
      gridAnalyticsService.getDemandForecast(),
      gridAnalyticsService.getRenewableIntegration(),
      gridAnalyticsService.getGridAlerts(),
      gridAnalyticsService.getDeviceFeatures(),
      gridAnalyticsService.getDeviceConfigs(),
      gridAnalyticsService.getAdminNotifications(),
    ]);
    if (m.status     === 'fulfilled') setGridMetrics(m.value);
    if (c.status     === 'fulfilled') setClusters(c.value);
    if (f.status     === 'fulfilled') setForecast(f.value);
    if (a.status     === 'fulfilled') setAlerts(a.value);
    if (feat.status  === 'fulfilled') { setFeatures(feat.value); if (feat.value.length) setLastReadingTs(feat.value[0].lastSeen); }
    if (cfg.status   === 'fulfilled') setDeviceConfigs(cfg.value);
    if (notifs.status === 'fulfilled') setNotifications(notifs.value);
    setLoading(false);
  }, []);

  const markLive = useCallback(() => {
    setIsLive(true);
    if (liveTimer.current) clearTimeout(liveTimer.current);
    liveTimer.current = setTimeout(() => setIsLive(false), 35_000);
  }, []);

  useEffect(() => {
    fetchAll();
    // Poll every 2 minutes — realtime handles live reading updates
    const pollId = setInterval(fetchAll, 120_000);

    const readingsSub = supabase
      .channel('er-live')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'energy_readings' }, (payload) => {
        markLive();
        const row = payload.new as Record<string, unknown>;
        if (row?.timestamp) setLastReadingTs(row.timestamp as string);

        // Live-patch the matching device's metrics so device cards update instantly
        // without waiting for the next 120 s poll.
        const deviceId = row?.device_id as string | undefined;
        if (!deviceId) return;

        setFeatures(prev => {
          const idx = prev.findIndex(f => f.device_id === deviceId);
          if (idx === -1) {
            // Unknown device — do a full refresh to register it
            fetchAll();
            return prev;
          }
          const f = { ...prev[idx] };
          const pw = ((row.power_w ?? row.power ?? f.avgPower) as number);
          // Exponential moving average (α = 0.3) so the display smoothly tracks live power
          f.avgPower       = parseFloat((f.avgPower * 0.7 + pw * 0.3).toFixed(1));
          if (row.voltage)          f.avgVoltage     = parseFloat((row.voltage          as number).toFixed(2));
          if (row.power_factor)     f.avgPowerFactor = parseFloat((row.power_factor     as number).toFixed(3));
          if (row.frequency)        f.avgFrequency   = parseFloat((row.frequency        as number).toFixed(2));
          if (row.battery_voltage)  f.avgBattery     = parseFloat((row.battery_voltage  as number).toFixed(2));
          if (row.energy)           f.totalEnergy    = parseFloat((row.energy           as number).toFixed(3));
          if (row.cost)             f.totalCost      = parseFloat((row.cost             as number).toFixed(2));
          f.lastSeen = (row.timestamp as string) ?? f.lastSeen;
          f.status   = 'online';
          const updated = [...prev];
          updated[idx] = f;
          return updated;
        });
      })
      .subscribe();

    const notifSub = supabase
      .channel('notif-live')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'admin_notifications' }, (payload) => {
        const n = payload.new as AdminNotification & { id: string };
        const toast: Toast = { id: String(n.id ?? Date.now()), title: n.title ?? 'Notification', message: n.message ?? '', severity: n.severity ?? 'info' };
        setToasts(prev => [...prev, toast]);
        setTimeout(() => setToasts(prev => prev.filter(t => t.id !== toast.id)), 6_000);
        setNotifications(prev => [n as AdminNotification, ...prev]);
      })
      .subscribe();

    return () => {
      clearInterval(pollId);
      if (liveTimer.current) clearTimeout(liveTimer.current);
      supabase.removeChannel(readingsSub);
      supabase.removeChannel(notifSub);
    };
  }, [fetchAll, markLive]);

  useEffect(() => {
    if (activeTab !== 'history') return;
    setHistoryLoading(true);
    gridAnalyticsService.getEnergyHistory(histDevice || null, histRange)
      .then(d => { setHistoryData(d); setHistoryLoading(false); });
  }, [activeTab, histRange, histDevice]);

  useEffect(() => {
    const cfg = deviceConfigs.find(c => c.device_id === configDeviceId);
    if (cfg) { setConfigPrice(String(cfg.price_per_kwh)); setConfigMaxPower(String(cfg.max_power_w)); }
  }, [configDeviceId, deviceConfigs]);

  // Lazy-load utility analytics only when that tab is first opened
  useEffect(() => {
    if (activeTab !== 'utility' || utilityData || utilityLoading) return;
    setUtilityLoading(true);
    Promise.all([
      utilityAnalyticsService.getUtilityDashboardMetrics(),
      utilityAnalyticsService.getGridHealthMetrics(7),
      utilityAnalyticsService.getAnomalyTrends(),
      utilityAnalyticsService.getRenewableIntegration(7),
      utilityAnalyticsService.getTopConsumers(10),
      utilityAnalyticsService.getPricingStrategies(),
    ]).then(([metrics, gridHealth, anomalyTrends, renewable, topConsumers, pricingStrategies]) => {
      setUtilityData({ metrics, gridHealth, anomalyTrends, renewable, topConsumers, pricingStrategies });
    }).finally(() => setUtilityLoading(false));
  }, [activeTab, utilityData, utilityLoading]);

  /* ── Derived values ─── */
  const criticalAlerts = alerts.filter(a => a.severity === 'critical').length;
  const allDeviceIds   = [...new Set([...features.map(f => f.device_id), ...deviceConfigs.map(c => c.device_id)])];

  /* ── Actions (unchanged) ─── */
  const saveConfig = async () => {
    if (!configDeviceId || !configPrice || !configMaxPower) return;
    setSavingConfig(true);
    await gridAnalyticsService.upsertDeviceConfig(configDeviceId, parseFloat(configPrice), parseFloat(configMaxPower));
    setSavingConfig(false); setConfigSaved(true);
    setTimeout(() => setConfigSaved(false), 3_000);
    setDeviceConfigs(await gridAnalyticsService.getDeviceConfigs());
  };

  const sendNotification = async () => {
    if (!notifTitle.trim() || !notifMessage.trim()) return;
    setSendingNotif(true);
    await gridAnalyticsService.createAdminNotification({
      title: notifTitle.trim(), message: notifMessage.trim(), severity: notifSeverity,
      target_device_id: notifTarget || null, expires_at: notifExpiry || null,
    });
    setNotifTitle(''); setNotifMessage(''); setNotifTarget(''); setNotifExpiry('');
    setSendingNotif(false);
    setNotifications(await gridAnalyticsService.getAdminNotifications());
  };

  /* ── Sidebar navigation config ─── */
  const tabs: { id: Tab; label: string; badge?: number }[] = [
    { id: 'overview',  label: 'Overview'  },
    { id: 'map',       label: 'Map'       },
    { id: 'history',   label: 'History'   },
    { id: 'analytics', label: 'Analytics' },
    { id: 'settings',  label: 'Settings'  },
    { id: 'alerts',    label: 'Alerts',   badge: criticalAlerts || undefined },
    { id: 'utility',   label: 'Utility'   },
  ];

  /* ── Helpers for KPI card colours ─── */
  const loadStatus = !gridMetrics ? 'info'
    : gridMetrics.gridStability === 'critical' ? 'critical'
    : gridMetrics.gridStability === 'warning'  ? 'warning'
    : 'stable';

  const loadBarColor = !gridMetrics ? '#6b7280'
    : gridMetrics.gridLoadPercentage > 85 ? '#dc2626'
    : gridMetrics.gridLoadPercentage > 70 ? '#f59e0b'
    : '#10b981';

  /* ────────────────────────────── RENDER ────────────────────────────── */
  return (
    <div className="gmd-root">
      <ToastStack toasts={toasts} onDismiss={id => setToasts(prev => prev.filter(t => t.id !== id))} />

      <div className="gmd-shell">
        {/* ── Sidebar ──────────────────────────────────────────── */}
        <aside className="gmd-sidebar" aria-label="Dashboard navigation">
          {/* ZESCO logo */}
          <div className="gmd-sidebar-brand">
            <img src="/zesco-logo.png" alt="ZESCO" className="gmd-sidebar-logo" />
            <div>
              <div className="gmd-sidebar-brand-name">Grid Management</div>
              <div className="gmd-sidebar-brand-sub">Lusaka, Zambia</div>
            </div>
          </div>

          {/* Live status */}
          <div className="gmd-sidebar-status">
            <div className={`gmd-live-pill ${isLive ? 'gmd-live-pill--live' : ''}`}>
              <span className="gmd-live-dot" aria-hidden="true" />
              {isLive ? 'Live' : 'Polling'}
            </div>
            <div className="gmd-sidebar-meta">
              {lastReadingTs
                ? <><strong>Last:</strong> {new Date(lastReadingTs).toLocaleTimeString()}</>
                : <span>Waiting for data…</span>}
              <br />
              <strong>{features.length}</strong> device{features.length !== 1 ? 's' : ''} registered
            </div>
            {criticalAlerts > 0 && (
              <button
                className="gmd-sidebar-alert-pill"
                onClick={() => setActiveTab('alerts')}
                aria-label={`${criticalAlerts} critical alert${criticalAlerts > 1 ? 's' : ''}, click to view`}
              >
                ⚠ {criticalAlerts} critical alert{criticalAlerts > 1 ? 's' : ''}
              </button>
            )}
          </div>

          {/* Navigation */}
          <nav className="gmd-nav" aria-label="Sections">
            {tabs.map(tab => (
              <button
                key={tab.id}
                className={`gmd-nav-item ${activeTab === tab.id ? 'gmd-nav-item--active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
                aria-current={activeTab === tab.id ? 'page' : undefined}
              >
                <NavIcon id={tab.id} />
                <span className="gmd-nav-label">{tab.label}</span>
                {tab.badge ? <span className="gmd-nav-badge" aria-label={`${tab.badge} alerts`}>{tab.badge}</span> : null}
              </button>
            ))}
          </nav>

          <div className="gmd-sidebar-footer">
            ZESCO Grid v2.0 · {new Date().getFullYear()}
          </div>
        </aside>

        {/* ── Main content ──────────────────────────────────────── */}
        <main className="gmd-main">
          <div className="gmd-content">

            {/* ═══════════════════ OVERVIEW ═══════════════════════ */}
            {activeTab === 'overview' && (
              <>
                {/* Critical alert banner */}
                {criticalAlerts > 0 && (
                  <div className="gmd-alert-banner" role="alert">
                    <span className="gmd-alert-banner-dot" aria-hidden="true" />
                    <strong>{criticalAlerts} critical alert{criticalAlerts > 1 ? 's' : ''} require attention</strong>
                    <button className="gmd-alert-banner-btn" onClick={() => setActiveTab('alerts')}>
                      View alerts →
                    </button>
                  </div>
                )}

                {/* Row 1 — KPI cards (most important, shown first) */}
                <div className="gmd-kpi-row" aria-label="Key performance indicators">
                  {/* Grid Load */}
                  <div className={`gmd-kpi-card gmd-kpi-card--${loadStatus}`}>
                    <div className="gmd-kpi-label">Grid Load</div>
                    {loading ? <Skeleton h={40} /> : (
                      <>
                        <div className="gmd-kpi-value">
                          {gridMetrics ? `${gridMetrics.gridLoadPercentage.toFixed(1)}%` : '—'}
                        </div>
                        <div className="gmd-kpi-sub">
                          {gridMetrics ? <QBadge quality={gridMetrics.gridStability} /> : null}
                        </div>
                        {gridMetrics && (
                          <div className="gmd-kpi-progress">
                            <div
                              className="gmd-kpi-progress-fill"
                              style={{ width: `${Math.min(gridMetrics.gridLoadPercentage, 100)}%`, background: loadBarColor }}
                            />
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  {/* Total Demand */}
                  <div className="gmd-kpi-card gmd-kpi-card--info">
                    <div className="gmd-kpi-label">Total Demand</div>
                    {loading ? <Skeleton h={40} /> : (
                      <>
                        <div className="gmd-kpi-value">
                          {gridMetrics ? `${gridMetrics.totalDemand.toFixed(3)}` : '—'}
                        </div>
                        <div className="gmd-kpi-sub">MW {gridMetrics?.demandTrend}</div>
                        <div className="gmd-kpi-sub" style={{ marginTop: 4 }}>
                          Peak {gridMetrics?.peakDemand.toFixed(3) ?? '—'} MW
                        </div>
                      </>
                    )}
                  </div>

                  {/* Active Devices */}
                  <div className="gmd-kpi-card gmd-kpi-card--stable">
                    <div className="gmd-kpi-label">Active Devices</div>
                    {loading ? <Skeleton h={40} /> : (
                      <>
                        <div className="gmd-kpi-value">{features.length}</div>
                        <div className="gmd-kpi-sub">
                          {features.filter(f => f.status === 'online').length} online ·{' '}
                          {features.filter(f => f.status === 'offline').length} offline
                        </div>
                      </>
                    )}
                  </div>

                  {/* Renewable Mix */}
                  <div className="gmd-kpi-card gmd-kpi-card--stable">
                    <div className="gmd-kpi-label">Renewable Mix</div>
                    {loading ? <Skeleton h={40} /> : (
                      <>
                        <div className="gmd-kpi-value">
                          {gridMetrics ? `${gridMetrics.renewablePercentage.toFixed(1)}%` : '—'}
                        </div>
                        <div className="gmd-kpi-sub">of total generation</div>
                        {gridMetrics && (
                          <div className="gmd-kpi-progress">
                            <div
                              className="gmd-kpi-progress-fill"
                              style={{ width: `${gridMetrics.renewablePercentage}%`, background: '#10b981' }}
                            />
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* Row 2 — Device readings */}
                <div className="gmd-section">
                  <div className="gmd-section-hd">
                    <h2 className="gmd-section-title">Device Readings</h2>
                  </div>
                  <div className="gmd-section-bd">
                    {loading
                      ? <><Skeleton h={120} /><div style={{ marginTop: 10 }} /><Skeleton h={120} /></>
                      : features.length === 0
                      ? <EmptyState icon="device" title="Waiting for ESP32 data" sub="Device syncs every 30 seconds" />
                      : features.map(f => (
                        <div key={f.device_id} className={`gmd-device-card gmd-device-card--${f.status}`}>
                          <div className="gmd-device-header">
                            <div>
                              <div className="gmd-device-name">{f.device_name}</div>
                              <div className="gmd-device-id">{f.device_id}</div>
                            </div>
                            <QBadge quality={f.status} />
                          </div>

                          <div className="gmd-device-power-row">
                            <span className="gmd-device-power">{f.avgPower.toFixed(0)}</span>
                            <span className="gmd-device-power-unit">W avg</span>
                          </div>
                          <div className="gmd-device-meta">
                            {f.readingCount} readings · {f.hoursOfData}h window · Peak {f.peakPower.toFixed(0)} W
                          </div>

                          <div className="gmd-metric-grid">
                            <div className="gmd-metric">
                              <div className="gmd-metric-label">Voltage</div>
                              <div className="gmd-metric-value">{f.avgVoltage} V</div>
                              <QBadge quality={f.voltageQuality} />
                            </div>
                            <div className="gmd-metric">
                              <div className="gmd-metric-label">Power Factor</div>
                              <div className="gmd-metric-value">{f.avgPowerFactor.toFixed(3)}</div>
                              <QBadge quality={f.pfQuality} />
                            </div>
                            <div className="gmd-metric">
                              <div className="gmd-metric-label">Frequency</div>
                              <div className="gmd-metric-value">{f.avgFrequency} Hz</div>
                              <QBadge quality={f.freqQuality} />
                            </div>
                            <div className="gmd-metric">
                              <div className="gmd-metric-label">Battery</div>
                              <div className="gmd-metric-value">{f.avgBattery.toFixed(2)} V</div>
                            </div>
                            <div className="gmd-metric">
                              <div className="gmd-metric-label">Energy</div>
                              <div className="gmd-metric-value">{f.totalEnergy.toFixed(3)} kWh</div>
                            </div>
                            <div className="gmd-metric">
                              <div className="gmd-metric-label">Cost</div>
                              <div className="gmd-metric-value">K{f.totalCost.toFixed(2)}</div>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Row 3 — Demand forecast (least urgent, shown last) */}
                {forecast.length > 0 && (
                  <div className="gmd-section">
                    <div className="gmd-section-hd">
                      <h2 className="gmd-section-title">Demand Forecast</h2>
                    </div>
                    <div className="gmd-section-bd">
                      <ResponsiveContainer width="100%" height={200}>
                        <AreaChart data={forecast.map(f => ({
                          time: new Date(f.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                          demand: f.forecastedDemand,
                        }))}>
                          <defs>
                            <linearGradient id="fg" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%"  stopColor="#0066cc" stopOpacity={0.22} />
                              <stop offset="95%" stopColor="#0066cc" stopOpacity={0}   />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                          <XAxis dataKey="time" tick={{ fontSize: 10 }} />
                          <YAxis tick={{ fontSize: 10 }} />
                          <Tooltip formatter={(v: number) => [`${v.toFixed(2)} MW`, 'Forecast']} />
                          <Area type="monotone" dataKey="demand" stroke="#0066cc" fill="url(#fg)" strokeWidth={2} dot={false} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ═══════════════════ MAP ════════════════════════════ */}
            {activeTab === 'map' && (
              loading ? <Skeleton h={480} /> : (
                <>
                  <div className="gmd-map-container">
                    <InteractiveMap
                      clusters={clusters}
                      esp32Devices={features}
                      selectedCluster={selectedCluster}
                      onSelectCluster={setSelectedCluster}
                      onSelectDevice={setSelectedDevice}
                    />
                  </div>
                  {selectedCluster && (
                    <div style={{ marginTop: 16 }}>
                      <RackMeterDetails cluster={selectedCluster} selectedDeviceId={selectedDevice} onSelectDevice={setSelectedDevice} />
                    </div>
                  )}
                </>
              )
            )}

            {/* ═══════════════════ HISTORY ════════════════════════ */}
            {activeTab === 'history' && (
              <div className="gmd-section">
                <div className="gmd-section-hd">
                  <h2 className="gmd-section-title">Historical Readings</h2>
                  <div className="gmd-history-controls">
                    <select className="gmd-select" value={histDevice} onChange={e => setHistDevice(e.target.value)} style={{ minWidth: 160 }}>
                      <option value="">All devices</option>
                      {features.map(f => <option key={f.device_id} value={f.device_id}>{f.device_name}</option>)}
                    </select>
                    <div className="gmd-range-btns" role="group" aria-label="Time range">
                      {([24, 168, 720] as Range[]).map(h => (
                        <button
                          key={h}
                          className={`gmd-range-btn ${histRange === h ? 'gmd-range-btn--active' : ''}`}
                          onClick={() => setHistRange(h)}
                          aria-pressed={histRange === h}
                        >
                          {h === 24 ? '24 h' : h === 168 ? '7 d' : '30 d'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="gmd-section-bd">
                  {historyLoading ? <Skeleton h={320} /> : historyData.length === 0
                    ? <EmptyState icon="history" title="No historical data found" sub="Try a shorter range or check the device is syncing" />
                    : (() => {
                        const tickFmt = (ts: number) => {
                          const d = new Date(ts);
                          if (histRange === 24)  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                          if (histRange === 168) return d.toLocaleDateString([], { weekday: 'short' }) + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                          return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
                        };
                        const ttFmt = (ts: number) => {
                          const d = new Date(ts);
                          if (histRange === 24)  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                          return d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                        };
                        const xTick = histRange === 24
                          ? { fontSize: 11 }
                          : { fontSize: 10, angle: -35, textAnchor: 'end' as const };
                        const xHeight = histRange === 24 ? 20 : 50;
                        const tooltipStyle = { borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 12 };
                        const xAxisProps = {
                          dataKey: 'ts' as const,
                          type: 'number' as const,
                          scale: 'time' as const,
                          domain: ['dataMin', 'dataMax'] as [string, string],
                          tickFormatter: tickFmt,
                          tick: xTick,
                          minTickGap: 60,
                        };
                        return (
                          <>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 4 }}>
                              <p className="gmd-chart-label" style={{ margin: 0 }}>Power (W)</p>
                              <span style={{ fontSize: 11, color: '#6b7280' }}>{historyData.length} readings</span>
                            </div>
                            <ResponsiveContainer width="100%" height={300}>
                              <AreaChart data={historyData} margin={{ top: 8, right: 12, left: 0, bottom: xHeight }}>
                                <defs>
                                  <linearGradient id="pg" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%"  stopColor="#10b981" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}   />
                                  </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                                <XAxis {...xAxisProps} />
                                <YAxis tick={{ fontSize: 10 }} unit=" W" width={52} />
                                <Tooltip contentStyle={tooltipStyle} labelFormatter={ttFmt} formatter={(v: number) => [`${v} W`, 'Power']} />
                                <Area type="monotone" dataKey="power" name="Power (W)" stroke="#10b981" fill="url(#pg)" strokeWidth={1.5} dot={false} activeDot={{ r: 4 }} />
                              </AreaChart>
                            </ResponsiveContainer>

                            <p className="gmd-chart-label" style={{ marginTop: 32 }}>Voltage (V)</p>
                            <ResponsiveContainer width="100%" height={240}>
                              <LineChart data={historyData} margin={{ top: 8, right: 12, left: 0, bottom: xHeight }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                                <XAxis {...xAxisProps} />
                                <YAxis tick={{ fontSize: 10 }} domain={['auto', 'auto']} unit=" V" width={52} />
                                <Tooltip contentStyle={tooltipStyle} labelFormatter={ttFmt} formatter={(v: number) => [`${v} V`, 'Voltage']} />
                                <ReferenceLine y={230} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: '230 V nominal', fontSize: 10, fill: '#b45309', position: 'insideTopRight' }} />
                                <Line type="monotone" dataKey="voltage" name="Voltage" stroke="#0066cc" strokeWidth={1.5} dot={false} activeDot={{ r: 4 }} />
                              </LineChart>
                            </ResponsiveContainer>

                            <p className="gmd-chart-label" style={{ marginTop: 32 }}>Energy (kWh) &amp; Cost (ZMW)</p>
                            <ResponsiveContainer width="100%" height={240}>
                              <AreaChart data={historyData} margin={{ top: 8, right: 40, left: 0, bottom: xHeight }}>
                                <defs>
                                  <linearGradient id="eg" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.25} />
                                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}     />
                                  </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                                <XAxis {...xAxisProps} />
                                <YAxis yAxisId="e" tick={{ fontSize: 10 }} width={52} />
                                <YAxis yAxisId="c" orientation="right" tick={{ fontSize: 10 }} width={44} />
                                <Tooltip contentStyle={tooltipStyle} labelFormatter={ttFmt} />
                                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                                <Area  yAxisId="e" type="monotone" dataKey="energy" name="Energy (kWh)" stroke="#6366f1" fill="url(#eg)" strokeWidth={1.5} dot={false} activeDot={{ r: 4 }} />
                                <Line  yAxisId="c" type="monotone" dataKey="cost"   name="Cost (ZMW)"  stroke="#f59e0b" strokeWidth={1.5} dot={false} activeDot={{ r: 4 }} />
                              </AreaChart>
                            </ResponsiveContainer>
                          </>
                        );
                      })()
                  }
                </div>
              </div>
            )}

            {/* ═══════════════════ ANALYTICS ══════════════════════ */}
            {activeTab === 'analytics' && (
              <>
                {features.length > 0 && (
                  <div className="gmd-section">
                    <div className="gmd-section-hd">
                      <h2 className="gmd-section-title">Device Health Comparison</h2>
                    </div>
                    <div className="gmd-section-bd">
                      <ResponsiveContainer width="100%" height={240}>
                        <BarChart data={features.map(f => ({
                          name: f.device_name,
                          voltage: f.avgVoltage,
                          pf: parseFloat((f.avgPowerFactor * 100).toFixed(1)),
                          freq: f.avgFrequency,
                        }))}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                          <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                          <YAxis yAxisId="v"  domain={[200, 250]} tick={{ fontSize: 11 }} />
                          <YAxis yAxisId="pf" orientation="right" domain={[0, 100]} tick={{ fontSize: 11 }} />
                          <Tooltip /><Legend />
                          <Bar yAxisId="v"  dataKey="voltage" name="Voltage (V)"    fill="#0066cc" radius={[4, 4, 0, 0]} />
                          <Bar yAxisId="pf" dataKey="pf"      name="Power Factor %" fill="#10b981" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {clusters.length > 0 && (
                  <div className="gmd-section">
                    <div className="gmd-section-hd">
                      <h2 className="gmd-section-title">Geographic Load Distribution</h2>
                    </div>
                    <div className="gmd-section-bd">
                      <div className="gmd-clusters-grid">
                        {clusters.map(cluster => (
                          <div
                            key={cluster.id}
                            className={`gmd-cluster-card ${selectedCluster?.id === cluster.id ? 'selected' : ''}`}
                            onClick={() => setSelectedCluster(cluster)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={e => e.key === 'Enter' && setSelectedCluster(cluster)}
                            aria-pressed={selectedCluster?.id === cluster.id}
                          >
                            <div className="gmd-cluster-hd">
                              <h3>{cluster.name}</h3>
                              <span className="gmd-cluster-count">{cluster.deviceCount} devices</span>
                            </div>
                            <div className="gmd-cluster-metrics">
                              <div className="gmd-cluster-metric">
                                <span className="gmd-cluster-metric-label">Demand</span>
                                <span className="gmd-cluster-metric-value">{cluster.totalDemand.toFixed(3)} MW</span>
                              </div>
                              <div className="gmd-cluster-metric">
                                <span className="gmd-cluster-metric-label">Avg</span>
                                <span className="gmd-cluster-metric-value">{cluster.averageDemand.toFixed(3)} MW</span>
                              </div>
                              <div className="gmd-cluster-metric">
                                <span className="gmd-cluster-metric-label">Peak</span>
                                <span className="gmd-cluster-metric-value">{cluster.peakDemand.toFixed(3)} MW</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                      {selectedCluster && (
                        <div style={{ marginTop: 14 }}>
                          <CSVExport deviceId={selectedCluster.id} deviceName={selectedCluster.name} />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {clusters.length === 0 && features.length === 0 && (
                  <EmptyState icon="chart" title="No data yet" sub="Waiting for device readings" />
                )}
              </>
            )}

            {/* ═══════════════════ SETTINGS ═══════════════════════ */}
            {activeTab === 'settings' && (
              <div className="gmd-section">
                <div className="gmd-section-hd">
                  <h2 className="gmd-section-title">Tariff &amp; Device Configuration</h2>
                </div>
                <div className="gmd-section-bd">
                  <p style={{ fontSize: 13, color: 'var(--zesco-gray-500)', marginBottom: 20 }}>
                    Set the electricity tariff rate and power limit per device. The ESP32 polls this on every sync cycle.
                  </p>

                  {deviceConfigs.length > 0 && (
                    <div style={{ overflowX: 'auto', marginBottom: 24 }}>
                      <table className="gmd-table">
                        <thead>
                          <tr><th>Device ID</th><th>Price / kWh (ZMW)</th><th>Max Power (W)</th><th>Last Updated</th></tr>
                        </thead>
                        <tbody>
                          {deviceConfigs.map(cfg => (
                            <tr key={cfg.device_id}>
                              <td><strong>{cfg.device_id}</strong></td>
                              <td>K{cfg.price_per_kwh.toFixed(4)}</td>
                              <td>{cfg.max_power_w} W</td>
                              <td style={{ color: 'var(--zesco-gray-400)' }}>{new Date(cfg.updated_at).toLocaleString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  <div className="gmd-form-row">
                    <div className="gmd-form-group">
                      <label htmlFor="cfg-device">Device</label>
                      <select id="cfg-device" className="gmd-select" value={configDeviceId} onChange={e => setConfigDeviceId(e.target.value)}>
                        <option value="">— select device —</option>
                        {allDeviceIds.map(id => <option key={id} value={id}>{id}</option>)}
                      </select>
                    </div>
                    <div className="gmd-form-group">
                      <label htmlFor="cfg-price">Price per kWh (ZMW)</label>
                      <input id="cfg-price" className="gmd-input" type="number" step="0.0001" min="0" placeholder="1.87" value={configPrice} onChange={e => setConfigPrice(e.target.value)} />
                    </div>
                    <div className="gmd-form-group">
                      <label htmlFor="cfg-power">Max Power (W)</label>
                      <input id="cfg-power" className="gmd-input" type="number" step="1" min="0" placeholder="3000" value={configMaxPower} onChange={e => setConfigMaxPower(e.target.value)} />
                    </div>
                  </div>

                  <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
                    <button
                      className="gmd-btn-primary"
                      disabled={!configDeviceId || !configPrice || !configMaxPower || savingConfig}
                      onClick={saveConfig}
                    >
                      {savingConfig ? 'Saving…' : 'Save Configuration'}
                    </button>
                    {configSaved && (
                      <span style={{ color: 'var(--zesco-success)', fontSize: 13, fontWeight: 600 }}>
                        ✓ Saved — ESP32 picks this up on next sync
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ═══════════════════ ALERTS ═════════════════════════ */}
            {activeTab === 'alerts' && (
              <>
                {/* Send notification */}
                <div className="gmd-section">
                  <div className="gmd-section-hd">
                    <h2 className="gmd-section-title">Send Notification</h2>
                  </div>
                  <div className="gmd-section-bd">
                    <p style={{ fontSize: 13, color: 'var(--zesco-gray-500)', marginBottom: 16 }}>
                      Notifications appear on the ESP32 OLED display and stream in real time. Leave device blank to broadcast to all.
                    </p>
                    <div className="gmd-form-row">
                      <div className="gmd-form-group" style={{ flex: 2 }}>
                        <label htmlFor="notif-title">Title</label>
                        <input id="notif-title" className="gmd-input" type="text" maxLength={60} placeholder="e.g. Scheduled Maintenance" value={notifTitle} onChange={e => setNotifTitle(e.target.value)} />
                      </div>
                      <div className="gmd-form-group">
                        <label htmlFor="notif-sev">Severity</label>
                        <select id="notif-sev" className="gmd-select" value={notifSeverity} onChange={e => setNotifSeverity(e.target.value as 'info' | 'warning' | 'critical')}>
                          <option value="info">Info</option>
                          <option value="warning">Warning</option>
                          <option value="critical">Critical</option>
                        </select>
                      </div>
                    </div>
                    <div className="gmd-form-row">
                      <div className="gmd-form-group" style={{ flex: 3 }}>
                        <label htmlFor="notif-msg">Message</label>
                        <textarea id="notif-msg" className="gmd-input" style={{ resize: 'vertical', minHeight: 72 }} maxLength={200} value={notifMessage} onChange={e => setNotifMessage(e.target.value)} />
                      </div>
                    </div>
                    <div className="gmd-form-row">
                      <div className="gmd-form-group">
                        <label htmlFor="notif-target">Target Device</label>
                        <select id="notif-target" className="gmd-select" value={notifTarget} onChange={e => setNotifTarget(e.target.value)}>
                          <option value="">All devices (broadcast)</option>
                          {allDeviceIds.map(id => <option key={id} value={id}>{id}</option>)}
                        </select>
                      </div>
                      <div className="gmd-form-group">
                        <label htmlFor="notif-exp">Expires at</label>
                        <input id="notif-exp" className="gmd-input" type="datetime-local" value={notifExpiry} onChange={e => setNotifExpiry(e.target.value)} />
                      </div>
                    </div>
                    <div style={{ marginTop: 16 }}>
                      <button
                        className="gmd-btn-primary"
                        disabled={!notifTitle.trim() || !notifMessage.trim() || sendingNotif}
                        onClick={sendNotification}
                      >
                        {sendingNotif ? 'Sending…' : 'Send Notification'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Grid alerts */}
                <NotificationsPanel alerts={alerts} />

                {/* Sent notifications log */}
                {notifications.length > 0 && (
                  <div className="gmd-section">
                    <div className="gmd-section-hd">
                      <h2 className="gmd-section-title">Notification Log</h2>
                    </div>
                    <div className="gmd-section-bd">
                      {notifications.map(n => (
                        <div key={n.id} className={`gmd-notif-card gmd-notif-card--${n.severity}`}>
                          <div className="gmd-notif-hd">
                            <span className="gmd-notif-title">{n.title}</span>
                            <div className="gmd-notif-meta">
                              <QBadge quality={n.severity} />
                              <span className="gmd-notif-ts">{new Date(n.created_at).toLocaleString()}</span>
                              {!n.acknowledged && (
                                <button
                                  className="gmd-link-btn"
                                  onClick={async () => {
                                    await gridAnalyticsService.acknowledgeNotification(String(n.id));
                                    setNotifications(await gridAnalyticsService.getAdminNotifications());
                                  }}
                                >
                                  Dismiss
                                </button>
                              )}
                            </div>
                          </div>
                          <p className="gmd-notif-body">{n.message}</p>
                          {n.target_device_id && <span className="gmd-notif-target">→ {n.target_device_id}</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ═══════════════════ UTILITY ANALYTICS ═════════════ */}
            {activeTab === 'utility' && (
              <>
                {utilityLoading && (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, padding: '80px 0', color: 'var(--zesco-gray-400)' }}>
                    <Skeleton h={28} w={200} />
                    <Skeleton h={120} />
                    <Skeleton h={120} />
                  </div>
                )}

                {!utilityLoading && utilityData && (
                  <>
                    {/* KPI row */}
                    <div className="gmd-kpi-row" aria-label="Utility key metrics">
                      {[
                        { label: 'Grid Health',          value: `${utilityData.metrics.gridHealth.toFixed(1)}/100`,         bar: utilityData.metrics.gridHealth,          status: utilityData.metrics.gridHealth > 80 ? 'stable' : utilityData.metrics.gridHealth > 60 ? 'warning' : 'critical' },
                        { label: 'Forecast Accuracy',    value: `${utilityData.metrics.forecastAccuracy.toFixed(1)}%`,       bar: utilityData.metrics.forecastAccuracy,    status: 'info' },
                        { label: 'Renewable Mix',        value: `${utilityData.metrics.renewablePercentage.toFixed(1)}%`,    bar: utilityData.metrics.renewablePercentage, status: 'stable' },
                        { label: 'Capacity Utilization', value: `${utilityData.metrics.capacityUtilization.toFixed(1)}%`,    bar: utilityData.metrics.capacityUtilization, status: utilityData.metrics.capacityUtilization > 85 ? 'critical' : utilityData.metrics.capacityUtilization > 70 ? 'warning' : 'stable' },
                      ].map(({ label, value, bar, status }) => (
                        <div key={label} className={`gmd-kpi-card gmd-kpi-card--${status}`}>
                          <div className="gmd-kpi-label">{label}</div>
                          <div className="gmd-kpi-value">{value}</div>
                          <div className="gmd-kpi-progress">
                            <div className="gmd-kpi-progress-fill" style={{ width: `${Math.min(bar, 100)}%`, background: status === 'critical' ? '#dc2626' : status === 'warning' ? '#f59e0b' : '#10b981' }} />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Grid health chart */}
                    {utilityData.gridHealth.length > 0 && (
                      <div className="gmd-section">
                        <div className="gmd-section-hd">
                          <h2 className="gmd-section-title">Grid Health — 7 Days</h2>
                        </div>
                        <div className="gmd-section-bd">
                          <p className="gmd-chart-label">Power Factor &amp; Frequency</p>
                          <ResponsiveContainer width="100%" height={220}>
                            <LineChart data={utilityData.gridHealth}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                              <XAxis dataKey="measurement_date" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
                              <YAxis yAxisId="pf" domain={[0.8, 1]} tick={{ fontSize: 10 }} />
                              <YAxis yAxisId="hz" orientation="right" domain={[49, 51]} tick={{ fontSize: 10 }} />
                              <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 12 }} />
                              <Legend wrapperStyle={{ fontSize: 12 }} />
                              <Line yAxisId="pf" type="monotone" dataKey="power_factor_avg" stroke="#0066cc" strokeWidth={2} dot={false} name="Power Factor" />
                              <Line yAxisId="hz" type="monotone" dataKey="frequency_hz"     stroke="#10b981" strokeWidth={2} dot={false} name="Frequency (Hz)" />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    )}

                    {/* Renewable generation */}
                    {utilityData.renewable.length > 0 && (
                      <div className="gmd-section">
                        <div className="gmd-section-hd">
                          <h2 className="gmd-section-title">Renewable Generation — 7 Days</h2>
                        </div>
                        <div className="gmd-section-bd">
                          <ResponsiveContainer width="100%" height={220}>
                            <AreaChart data={utilityData.renewable}>
                              <defs>
                                <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f59e0b" stopOpacity={0.7}/><stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/></linearGradient>
                                <linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#0066cc" stopOpacity={0.7}/><stop offset="95%" stopColor="#0066cc" stopOpacity={0}/></linearGradient>
                                <linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.7}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient>
                              </defs>
                              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                              <XAxis dataKey="measurement_date" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
                              <YAxis tick={{ fontSize: 10 }} unit=" MW" />
                              <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 12 }} />
                              <Legend wrapperStyle={{ fontSize: 12 }} />
                              <Area type="monotone" dataKey="solar_generation_mw" stackId="1" stroke="#f59e0b" fill="url(#sg)" name="Solar" />
                              <Area type="monotone" dataKey="wind_generation_mw"  stackId="1" stroke="#0066cc" fill="url(#wg)" name="Wind"  />
                              <Area type="monotone" dataKey="hydro_generation_mw" stackId="1" stroke="#10b981" fill="url(#hg)" name="Hydro" />
                            </AreaChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    )}

                    {/* Anomaly trends */}
                    {utilityData.anomalyTrends.length > 0 && (
                      <div className="gmd-section">
                        <div className="gmd-section-hd">
                          <h2 className="gmd-section-title">Anomaly Trends</h2>
                        </div>
                        <div className="gmd-section-bd">
                          <ResponsiveContainer width="100%" height={180}>
                            <BarChart data={utilityData.anomalyTrends}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                              <XAxis dataKey="type" tick={{ fontSize: 10 }} />
                              <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                              <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 12 }} />
                              <Bar dataKey="count" fill="#FF6B35" radius={[4, 4, 0, 0]} name="Count" />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    )}

                    {/* Top consumers */}
                    {utilityData.topConsumers.length > 0 && (
                      <div className="gmd-section">
                        <div className="gmd-section-hd">
                          <h2 className="gmd-section-title">Top 10 Consumers</h2>
                        </div>
                        <div className="gmd-section-bd" style={{ overflowX: 'auto' }}>
                          <table className="gmd-table">
                            <thead>
                              <tr>
                                <th>Customer</th>
                                <th>Devices</th>
                                <th>Total kWh</th>
                                <th>Avg Power (W)</th>
                                <th>Peak Power (W)</th>
                                <th>Est. Cost (ZMW)</th>
                              </tr>
                            </thead>
                            <tbody>
                              {utilityData.topConsumers.map((c, i) => (
                                <tr key={i}>
                                  <td style={{ fontWeight: 500 }}>{c.email}</td>
                                  <td>{c.device_count}</td>
                                  <td>{c.total_consumption_kwh.toFixed(2)}</td>
                                  <td>{c.avg_power_w.toFixed(0)}</td>
                                  <td>{c.peak_power_w.toFixed(0)}</td>
                                  <td>K{c.estimated_cost_zmw.toFixed(2)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Pricing strategies */}
                    {utilityData.pricingStrategies.length > 0 && (
                      <div className="gmd-section">
                        <div className="gmd-section-hd">
                          <h2 className="gmd-section-title">Active Tariff Strategies</h2>
                        </div>
                        <div className="gmd-section-bd">
                          <div className="gmd-clusters-grid">
                            {utilityData.pricingStrategies.map(s => (
                              <div key={s.id} className="gmd-cluster-card">
                                <div className="gmd-cluster-hd">
                                  <h3>{s.strategy_name}</h3>
                                  {s.active && <QBadge quality="online" />}
                                </div>
                                <p style={{ fontSize: 13, color: 'var(--zesco-gray-500)', margin: '6px 0 10px' }}>{s.description}</p>
                                <div className="gmd-cluster-metrics">
                                  <div className="gmd-cluster-metric"><span className="gmd-cluster-metric-label">Base Rate</span><span className="gmd-cluster-metric-value">ZMW {s.base_rate_zmw.toFixed(2)}/kWh</span></div>
                                  <div className="gmd-cluster-metric"><span className="gmd-cluster-metric-label">Peak Mult.</span><span className="gmd-cluster-metric-value">{s.peak_multiplier.toFixed(2)}x</span></div>
                                  <div className="gmd-cluster-metric"><span className="gmd-cluster-metric-label">Off-Peak Disc.</span><span className="gmd-cluster-metric-value">{(s.off_peak_discount * 100).toFixed(0)}%</span></div>
                                </div>
                                <div style={{ marginTop: 8, fontSize: 12, color: 'var(--zesco-gray-400)' }}>Peak hours: {s.peak_hours}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Empty state */}
                    {!utilityData.gridHealth.length && !utilityData.renewable.length && !utilityData.topConsumers.length && (
                      <EmptyState icon="chart" title="No utility data available" sub="Utility analytics tables may not be populated yet" />
                    )}
                  </>
                )}

                {!utilityLoading && !utilityData && (
                  <EmptyState icon="chart" title="Failed to load utility analytics" sub="Check your Supabase connection" />
                )}
              </>
            )}

          </div>
        </main>
      </div>
    </div>
  );
}
