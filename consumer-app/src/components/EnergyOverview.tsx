import React, { useEffect, useState } from 'react';
import { dataService } from '../services/dataService';
import { Zap, TrendingUp, DollarSign } from 'lucide-react';
import '../styles/components.css';

interface EnergyOverviewProps {
  deviceId: string;
}

export function EnergyOverview({ deviceId }: EnergyOverviewProps) {
  const [currentPower, setCurrentPower] = useState(0);
  const [todayUsage, setTodayUsage] = useState(0);
  const [currentCost, setCurrentCost] = useState(0);
  const [currentPrice, setCurrentPrice] = useState(0);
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

  return (
    <div className="energy-overview">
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
          <h3>Estimated Cost</h3>
        </div>
        <div className="card-value">ZMW {currentCost.toFixed(2)}</div>
        <div className="card-unit">Today</div>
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
  );
}
