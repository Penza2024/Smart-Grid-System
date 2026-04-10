import React, { useEffect, useState } from 'react';
import { dataService } from '../services/dataService';
import { TrendingDown, TrendingUp, AlertCircle, Lightbulb } from 'lucide-react';
import '../styles/components.css';

interface PersonalizedInsightsProps {
  deviceId: string;
}

interface Insight {
  type: 'positive' | 'warning' | 'tip';
  title: string;
  message: string;
  icon: React.ReactNode;
}

export function PersonalizedInsights({ deviceId }: PersonalizedInsightsProps) {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    todayUsage: 0,
    yesterdayUsage: 0,
    weekAverage: 0,
    monthAverage: 0,
    currentPrice: 0,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const price = await dataService.getCurrentEnergyPrice();
        const aggregates = await dataService.getDailyAggregates(deviceId, 31);

        if (aggregates.length === 0) {
          setLoading(false);
          return;
        }

        const today = new Date().toISOString().split('T')[0];
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

        const todayData = aggregates.find(a => a.date === today);
        const yesterdayData = aggregates.find(a => a.date === yesterday);

        const todayUsage = todayData?.total_energy_kwh || 0;
        const yesterdayUsage = yesterdayData?.total_energy_kwh || 0;
        const weekAverage = aggregates.slice(0, 7).reduce((sum, a) => sum + (a.total_energy_kwh || 0), 0) / 7;
        const monthAverage = aggregates.reduce((sum, a) => sum + (a.total_energy_kwh || 0), 0) / aggregates.length;

        setStats({
          todayUsage,
          yesterdayUsage,
          weekAverage,
          monthAverage,
          currentPrice: price,
        });

        // Generate insights
        const newInsights: Insight[] = [];

        // Comparison with yesterday
        if (todayUsage < yesterdayUsage * 0.9) {
          newInsights.push({
            type: 'positive',
            title: 'Great Job!',
            message: `You used ${((1 - todayUsage / yesterdayUsage) * 100).toFixed(0)}% less energy today than yesterday.`,
            icon: <TrendingDown size={20} />,
          });
        } else if (todayUsage > yesterdayUsage * 1.1) {
          newInsights.push({
            type: 'warning',
            title: 'Higher Usage',
            message: `Your usage is ${((todayUsage / yesterdayUsage - 1) * 100).toFixed(0)}% higher than yesterday.`,
            icon: <TrendingUp size={20} />,
          });
        }

        // Comparison with weekly average
        if (todayUsage > weekAverage * 1.2) {
          newInsights.push({
            type: 'warning',
            title: 'Above Average',
            message: `Today's usage is ${((todayUsage / weekAverage - 1) * 100).toFixed(0)}% above your weekly average.`,
            icon: <AlertCircle size={20} />,
          });
        }

        // Peak hour tip
        newInsights.push({
          type: 'tip',
          title: 'Peak Hour Savings',
          message: 'Shift heavy appliance usage to off-peak hours (typically 10 PM - 6 AM) to reduce costs.',
          icon: <Lightbulb size={20} />,
        });

        // Budget alignment
        const monthlyUsage = aggregates.reduce((sum, a) => sum + (a.total_energy_kwh || 0), 0);
        const monthlyCost = monthlyUsage * price;
        const budgetLimit = 500;
        
        if (monthlyCost > budgetLimit * 0.8) {
          newInsights.push({
            type: 'warning',
            title: 'Budget Alert',
            message: `You've used ${((monthlyCost / budgetLimit) * 100).toFixed(0)}% of your monthly budget.`,
            icon: <AlertCircle size={20} />,
          });
        }

        // Appliance efficiency tip
        newInsights.push({
          type: 'tip',
          title: 'Appliance Tips',
          message: 'Unplug devices when not in use. Phantom power can account for 5-10% of your bill.',
          icon: <Lightbulb size={20} />,
        });

        setInsights(newInsights);
      } catch (err) {
        console.error('Error fetching insights:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [deviceId]);

  if (loading) {
    return <div className="loading">Generating insights...</div>;
  }

  return (
    <div className="personalized-insights">
      <h3>Personalized Insights</h3>
      <div className="insights-container">
        {insights.map((insight, idx) => (
          <div key={idx} className={`insight-card insight-${insight.type}`}>
            <div className="insight-icon">
              {insight.icon}
            </div>
            <div className="insight-content">
              <h4>{insight.title}</h4>
              <p>{insight.message}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Stats */}
      <div className="insights-stats">
        <div className="stat-box">
          <span className="stat-label">Today</span>
          <span className="stat-value">{stats.todayUsage.toFixed(2)} kWh</span>
        </div>
        <div className="stat-box">
          <span className="stat-label">Weekly Avg</span>
          <span className="stat-value">{stats.weekAverage.toFixed(2)} kWh</span>
        </div>
        <div className="stat-box">
          <span className="stat-label">Monthly Avg</span>
          <span className="stat-value">{stats.monthAverage.toFixed(2)} kWh</span>
        </div>
      </div>
    </div>
  );
}
