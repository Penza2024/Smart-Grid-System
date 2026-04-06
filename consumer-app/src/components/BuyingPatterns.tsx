import React, { useEffect, useState } from 'react';
import { dataService } from '../services/dataService';
import '../styles/components.css';

interface BuyingPatternsProps {
  deviceId: string;
}

export function BuyingPatterns({ deviceId }: BuyingPatternsProps) {
  const [peakUsage, setPeakUsage] = useState(0);
  const [offPeakUsage, setOffPeakUsage] = useState(0);
  const [peakPercentage, setPeakPercentage] = useState(0);

  useEffect(() => {
    const fetchPatterns = async () => {
      try {
        const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
        const endDate = new Date().toISOString();
        
        const readings = await dataService.getReadingsByDateRange(deviceId, startDate, endDate);

        if (readings && readings.length > 0) {
          // Calculate peak hours (6 PM - 9 PM) vs off-peak
          const peakReadings = readings.filter(r => {
            const hour = new Date(r.timestamp).getHours();
            return hour >= 18 && hour < 21;
          });

          const offPeakReadings = readings.filter(r => {
            const hour = new Date(r.timestamp).getHours();
            return !(hour >= 18 && hour < 21);
          });

          const peakAvg = peakReadings.length > 0 
            ? peakReadings.reduce((sum, r) => sum + r.power_w, 0) / peakReadings.length 
            : 0;
          
          const offPeakAvg = offPeakReadings.length > 0 
            ? offPeakReadings.reduce((sum, r) => sum + r.power_w, 0) / offPeakReadings.length 
            : 0;

          const peakEnergy = peakReadings.reduce((sum, r) => sum + r.energy_kwh, 0);
          const offPeakEnergy = offPeakReadings.reduce((sum, r) => sum + r.energy_kwh, 0);
          const totalEnergy = peakEnergy + offPeakEnergy;

          setPeakUsage(peakAvg);
          setOffPeakUsage(offPeakAvg);
          setPeakPercentage(totalEnergy > 0 ? (peakEnergy / totalEnergy) * 100 : 0);
        }
      } catch (err) {
        console.error('Error fetching patterns:', err);
      }
    };

    fetchPatterns();
  }, [deviceId]);

  return (
    <div className="buying-patterns">
      <div className="pattern-card">
        <h4>Peak Hours (6 PM - 9 PM)</h4>
        <div className="value">{peakUsage.toFixed(0)} W</div>
        <div className="percentage">{peakPercentage.toFixed(1)}% of daily usage</div>
      </div>

      <div className="pattern-card">
        <h4>Off-Peak Hours</h4>
        <div className="value">{offPeakUsage.toFixed(0)} W</div>
        <div className="percentage">{(100 - peakPercentage).toFixed(1)}% of daily usage</div>
      </div>

      <div className="pattern-card">
        <h4>Recommendation</h4>
        <div className="recommendation">
          {peakPercentage > 60
            ? 'Consider shifting usage to off-peak hours to reduce costs'
            : 'Your usage pattern is well-balanced'}
        </div>
      </div>
    </div>
  );
}
