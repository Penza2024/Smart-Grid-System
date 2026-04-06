import React, { useEffect, useState } from 'react';
import { dataService } from '../services/dataService';
import '../styles/components.css';

interface CostCalculatorProps {
  deviceId: string;
}

export function CostCalculator({ deviceId }: CostCalculatorProps) {
  const [dailyCost, setDailyCost] = useState(0);
  const [monthlyCost, setMonthlyCost] = useState(0);
  const [yearlyCost, setYearlyCost] = useState(0);

  useEffect(() => {
    const fetchCosts = async () => {
      try {
        const price = await dataService.getCurrentEnergyPrice();
        const now = new Date();

        // Get today's cost
        const today = now.toISOString().split('T')[0];
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
        const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).toISOString();
        
        const todayConsumption = await dataService.getTotalConsumption(deviceId, todayStart, todayEnd);
        setDailyCost(todayConsumption * price);

        // Get this month's cost
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
        const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString();

        const monthConsumption = await dataService.getTotalConsumption(deviceId, monthStart, monthEnd);
        setMonthlyCost(monthConsumption * price);

        // Get this year's cost
        const yearStart = new Date(now.getFullYear(), 0, 1).toISOString();
        const yearEnd = new Date(now.getFullYear(), 11, 31).toISOString();

        const yearConsumption = await dataService.getTotalConsumption(deviceId, yearStart, yearEnd);
        setYearlyCost(yearConsumption * price);
      } catch (err) {
        console.error('Error fetching costs:', err);
      }
    };

    fetchCosts();
  }, [deviceId]);

  return (
    <div className="cost-calculator">
      <div className="cost-card">
        <h4>Today</h4>
        <div className="cost-value">ZMW {dailyCost.toFixed(2)}</div>
      </div>

      <div className="cost-card">
        <h4>This Month</h4>
        <div className="cost-value">ZMW {monthlyCost.toFixed(2)}</div>
      </div>

      <div className="cost-card">
        <h4>This Year</h4>
        <div className="cost-value">ZMW {yearlyCost.toFixed(2)}</div>
      </div>
    </div>
  );
}
