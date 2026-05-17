import {
  ComposedChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import type { DemandForecast } from '../types/gridMetrics';
import '../styles/demand-forecast.css';

interface Props { forecast: DemandForecast[]; }

export function GridDemandForecast({ forecast }: Props) {
  return (
    <div className="demand-forecast-section">
      <h2>24-Hour Demand Forecast</h2>
      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart data={forecast}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="timestamp"
            tickFormatter={(t) => `${new Date(t).getHours()}:00`}
          />
          <YAxis yAxisId="left" label={{ value: 'Demand (MW)', angle: -90, position: 'insideLeft' }} />
          <YAxis yAxisId="right" orientation="right" label={{ value: 'Renewable (MW)', angle: 90, position: 'insideRight' }} />
          <Tooltip
            formatter={(v: any) => Number(v).toFixed(1)}
            labelFormatter={(l) => new Date(l).toLocaleTimeString()}
          />
          <Legend />
          <Line yAxisId="left" type="monotone" dataKey="forecastedDemand" stroke="#cc0000" name="Forecasted Demand" strokeWidth={2} />
          <Line yAxisId="right" type="monotone" dataKey="renewableAvailability" stroke="#00aa66" name="Renewable Available" strokeWidth={2} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
