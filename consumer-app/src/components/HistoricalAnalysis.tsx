import React, { useEffect, useState } from 'react';
import { dataService } from '../services/dataService';
import '../styles/components.css';

interface HistoricalAnalysisProps {
  deviceId: string;
}

export function HistoricalAnalysis({ deviceId }: HistoricalAnalysisProps) {
  const [thisMonth, setThisMonth] = useState(0);
  const [lastMonth, setLastMonth] = useState(0);
  const [monthChange, setMonthChange] = useState(0);

  useEffect(() => {
    const fetchHistorical = async () => {
      try {
        const now = new Date();
        const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
        const thisMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString();
        
        const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString();
        const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0).toISOString();

        // This month
        const thisMonthConsumption = await dataService.getTotalConsumption(deviceId, thisMonthStart, thisMonthEnd);
        setThisMonth(thisMonthConsumption);

        // Last month
        const lastMonthConsumption = await dataService.getTotalConsumption(deviceId, lastMonthStart, lastMonthEnd);
        setLastMonth(lastMonthConsumption);

        if (lastMonthConsumption > 0) {
          const change = ((thisMonthConsumption - lastMonthConsumption) / lastMonthConsumption) * 100;
          setMonthChange(change);
        }
      } catch (err) {
        console.error('Error fetching historical data:', err);
      }
    };

    fetchHistorical();
  }, [deviceId]);

  return (
    <div className="historical-analysis">
      <div className="comparison-card">
        <h4>This Month vs Last Month</h4>
        <div className="comparison-values">
          <div className="value-item">
            <span className="label">This Month:</span>
            <span className="value">{thisMonth.toFixed(2)} kWh</span>
          </div>
          <div className="value-item">
            <span className="label">Last Month:</span>
            <span className="value">{lastMonth.toFixed(2)} kWh</span>
          </div>
        </div>
        <div className={`change ${monthChange > 0 ? 'increase' : 'decrease'}`}>
          {monthChange > 0 ? '↑' : '↓'} {Math.abs(monthChange).toFixed(1)}%
        </div>
      </div>
    </div>
  );
}
