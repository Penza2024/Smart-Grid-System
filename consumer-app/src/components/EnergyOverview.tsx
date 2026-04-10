import React, { useEffect, useState } from 'react';
import { dataService } from '../services/dataService';
import { Zap, TrendingUp, DollarSign, AlertCircle } from 'lucide-react';
import '../styles/components.css';

interface EnergyOverviewProps {
  deviceId: string;
}

interface MonthlyStats {
  totalUsage: number;
  totalCost: number;
  budgetUsed: number;
  daysRemaining: number;
  budgetLimit: number;
}

export function EnergyOverview({ deviceId }: EnergyOverviewProps) {
  const [currentPower, setCurrentPower] = useState(0);
  const [todayUsage, setTodayUsage] = useState(0);
  const [currentCost, setCurrentCost] = useState(0);
  const [currentPrice, setCurrentPrice] = useState(0);
  const [monthlyStats, setMonthlyStats] = useState<MonthlyStats>({
    totalUsage: 0,
    totalCost: 0,
    budgetUsed: 0,
    daysRemaining: 0,
    budgetLimit: 500,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get latest reading
        const readings = await dataService.getLatestReadings(deviceId, 1);
        if (readings.length > 0) {
          setCurrentPower(readings[0].power_w || 0);
        }

        // Get today's aggregate
        const today = new Date().toISOString().split('T')[0];
        const aggregates = await dataService.getDailyAggregates(deviceId, 1);
        if (aggregates.length > 0) {
          const todayAggregate = aggregates.find(a => a.date === today);
          if (todayAggregate) {
            setTodayUsage(todayAggregate.total_energy_kwh || 0);
            setCurrentCost((todayAggregate.total_energy_kwh || 0) * currentPrice);
          }
        }

        // Get current energy price
        const price = await dataService.getCurrentEnergyPrice();
        setCurrentPrice(price);

        // Calculate monthly stats
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        const daysInMonth = monthEnd.getDate();
        const currentDay = now.getDate();
        const daysRemaining = daysInMonth - currentDay;

        // Get month aggregates
        const monthAggregates = await dataService.getDailyAggregates(deviceId, 31);
        const monthlyUsage = monthAggregates.reduce((sum, a) => sum + (a.total_energy_kwh || 0), 0);
        const monthlyCost = monthlyUsage * price;
        const budgetLimit = 500;
        const budgetUsed = (monthlyCost / budgetLimit) * 100;

        setMonthlyStats({
          totalUsage: monthlyUsage,
          totalCost: monthlyCost,
          budgetUsed: Math.min(budgetUsed, 100),
          daysRemaining,
          budgetLimit,
        });
      } catch (err) {
        console.error('Error fetching overview data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    
    // Refresh every 30 seconds
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [deviceId, currentPrice]);

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  const budgetStatus = monthlyStats.budgetUsed > 100 ? 'exceeded' : monthlyStats.budgetUsed > 80 ? 'warning' : 'ok';
  const budgetRemaining = monthlyStats.budgetLimit - monthlyStats.totalCost;

  return (
    <div className="energy-overview">
      {/* Top Stats Cards */}
      <div className="overview-cards-grid">
        <div className="overview-card">
          <div className="card-header">
            <Zap className="card-icon" />
            <h3>Current Power</h3>
          </div>
          <div className="card-value">{currentPower.toFixed(0)}</div>
          <div className="card-unit">Watts</div>
        </div>

        <div className="overview-card">
          <div className="card-header">
            <TrendingUp className="card-icon" />
            <h3>Today's Usage</h3>
          </div>
          <div className="card-value">{todayUsage.toFixed(2)}</div>
          <div className="card-unit">kWh</div>
        </div>

        <div className="overview-card">
          <div className="card-header">
            <DollarSign className="card-icon" />
            <h3>Today's Cost</h3>
          </div>
          <div className="card-value">ZMW {currentCost.toFixed(2)}</div>
          <div className="card-unit">Estimated</div>
        </div>

        <div className="overview-card">
          <div className="card-header">
            <Zap className="card-icon" />
            <h3>Energy Rate</h3>
          </div>
          <div className="card-value">ZMW {currentPrice.toFixed(2)}</div>
          <div className="card-unit">per kWh</div>
        </div>
      </div>

      {/* Monthly Budget Tracking */}
      <div className="monthly-budget-section">
        <h3>Monthly Budget Tracking</h3>
        <div className="budget-stats-grid">
          <div className="budget-stat">
            <div className="stat-label">Monthly Usage</div>
            <div className="stat-value">{monthlyStats.totalUsage.toFixed(1)} kWh</div>
          </div>
          <div className="budget-stat">
            <div className="stat-label">Monthly Spend</div>
            <div className="stat-value">ZMW {monthlyStats.totalCost.toFixed(2)}</div>
          </div>
          <div className="budget-stat">
            <div className="stat-label">Budget Remaining</div>
            <div className={`stat-value ${budgetStatus}`}>
              ZMW {Math.max(budgetRemaining, 0).toFixed(2)}
            </div>
          </div>
          <div className="budget-stat">
            <div className="stat-label">Days Left</div>
            <div className="stat-value">{monthlyStats.daysRemaining} days</div>
          </div>
        </div>

        {/* Budget Progress Bar */}
        <div className="budget-progress-container">
          <div className="progress-label">
            <span>Budget Used</span>
            <span className={`progress-percent ${budgetStatus}`}>
              {monthlyStats.budgetUsed.toFixed(0)}%
            </span>
          </div>
          <div className={`progress-bar ${budgetStatus}`}>
            <div 
              className="progress-fill" 
              style={{ width: `${Math.min(monthlyStats.budgetUsed, 100)}%` }}
            />
          </div>
          {budgetStatus === 'exceeded' && (
            <div className="budget-alert">
              <AlertCircle size={16} />
              <span>Budget exceeded by ZMW {Math.abs(budgetRemaining).toFixed(2)}</span>
            </div>
          )}
          {budgetStatus === 'warning' && (
            <div className="budget-warning">
              <AlertCircle size={16} />
              <span>Approaching budget limit. {monthlyStats.daysRemaining} days remaining.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
