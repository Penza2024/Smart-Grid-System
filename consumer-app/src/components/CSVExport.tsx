import React, { useState } from 'react';
import { dataService } from '../services/dataService';
import { Download } from 'lucide-react';
import '../styles/components.css';

interface CSVExportProps {
  deviceId: string;
  deviceName: string;
}

export function CSVExport({ deviceId, deviceName }: CSVExportProps) {
  const [exporting, setExporting] = useState(false);

  const handleExport = async (days: number) => {
    setExporting(true);
    try {
      const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
      const endDate = new Date().toISOString();

      const readings = await dataService.getReadingsByDateRange(deviceId, startDate, endDate);

      // Convert to CSV
      const headers = ['Timestamp', 'Voltage (V)', 'Current (A)', 'Power (W)', 'Energy (kWh)', 'Power Factor', 'Frequency (Hz)'];
      const rows = readings.map((row: any) => [
        new Date(row.timestamp).toISOString(),
        row.voltage?.toFixed(2) || '',
        row.current?.toFixed(2) || '',
        row.power_w?.toFixed(2) || '',
        row.energy_kwh?.toFixed(4) || '',
        row.power_factor?.toFixed(2) || '',
        row.frequency?.toFixed(1) || '',
      ]);

      const csv = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');

      // Download
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${deviceName}_${days}d_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export error:', error);
      alert('Failed to export data');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="csv-export">
      <div className="export-buttons">
        <button onClick={() => handleExport(30)} disabled={exporting} className="export-btn">
          <Download size={18} />
          Last 30 Days
        </button>
        <button onClick={() => handleExport(90)} disabled={exporting} className="export-btn">
          <Download size={18} />
          Last 90 Days
        </button>
        <button onClick={() => handleExport(365)} disabled={exporting} className="export-btn">
          <Download size={18} />
          Last Year
        </button>
      </div>
      {exporting && <div className="exporting">Exporting...</div>}
    </div>
  );
}
