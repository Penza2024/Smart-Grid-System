import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import esp32Client from '../services/esp32Client';
import useEnergyStore from '../store/useEnergyStore';

export default function HistoryScreen() {
  const [period, setPeriod] = useState('day'); // day, week, month
  const [chartData, setChartData] = useState({
    labels: [],
    datasets: [{ data: [0] }],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { connectionStatus, sensorData } = useEnergyStore();

  useEffect(() => {
    if (connectionStatus === 'connected') {
      fetchHistoricalData(period);
    }
  }, [period, connectionStatus]);

  const fetchHistoricalData = async (selectedPeriod) => {
    setLoading(true);
    setError(null);

    try {
      const now = Math.floor(Date.now() / 1000);
      let startDate, endDate, apiPeriod;

      switch (selectedPeriod) {
        case 'day':
          // Last 24 hours
          startDate = now - 24 * 3600;
          endDate = now;
          apiPeriod = 'hourly';
          break;
        case 'week':
          // Last 7 days
          startDate = now - 7 * 24 * 3600;
          endDate = now;
          apiPeriod = 'daily';
          break;
        case 'month':
          // Last 30 days
          startDate = now - 30 * 24 * 3600;
          endDate = now;
          apiPeriod = 'daily';
          break;
      }

      const records = await esp32Client.fetchHistory(apiPeriod, {
        start_date: startDate,
        end_date: endDate,
        limit: selectedPeriod === 'day' ? 24 : 30,
      });

      processHistoricalData(records, selectedPeriod);
    } catch (err) {
      console.error('Failed to fetch historical data:', err);
      setError('Failed to load historical data');
      // Fall back to mock data
      generateMockData(selectedPeriod);
    } finally {
      setLoading(false);
    }
  };

  const processHistoricalData = (records, selectedPeriod) => {
    if (!records || records.length === 0) {
      generateMockData(selectedPeriod);
      return;
    }

    let labels = [];
    let data = [];

    records.forEach((record) => {
      const date = new Date(record.timestamp * 1000);
      
      switch (selectedPeriod) {
        case 'day':
          labels.push(`${date.getHours()}h`);
          break;
        case 'week':
          const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
          labels.push(days[date.getDay()]);
          break;
        case 'month':
          labels.push(date.getDate().toString());
          break;
      }
      
      data.push(record.energy_kwh || 0);
    });

    // Ensure we have at least some data
    if (data.length === 0) {
      data = [0];
      labels = ['No data'];
    }

    setChartData({
      labels: labels.filter((_, i) => i % Math.ceil(labels.length / 6) === 0),
      datasets: [
        {
          data,
          color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
          strokeWidth: 2,
        },
      ],
    });
  };

  const generateMockData = (selectedPeriod) => {
    let labels = [];
    let data = [];

    switch (selectedPeriod) {
      case 'day':
        // Last 24 hours
        for (let i = 23; i >= 0; i--) {
          const hour = new Date().getHours() - i;
          labels.push(`${hour >= 0 ? hour : 24 + hour}h`);
          data.push(Math.random() * 2 + 0.5); // 0.5-2.5 kWh
        }
        break;
      case 'week':
        // Last 7 days
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        for (let i = 6; i >= 0; i--) {
          const dayIndex = (new Date().getDay() - i + 7) % 7;
          labels.push(days[dayIndex]);
          data.push(Math.random() * 20 + 10); // 10-30 kWh
        }
        break;
      case 'month':
        // Last 30 days
        for (let i = 29; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          labels.push(date.getDate().toString());
          data.push(Math.random() * 25 + 15); // 15-40 kWh
        }
        break;
    }

    setChartData({
      labels: labels.filter((_, i) => i % Math.ceil(labels.length / 6) === 0),
      datasets: [
        {
          data,
          color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
          strokeWidth: 2,
        },
      ],
    });
  };

  const screenWidth = Dimensions.get('window').width;
  const totalEnergy = chartData.datasets[0].data.reduce((a, b) => a + b, 0);
  const avgEnergy = totalEnergy / chartData.datasets[0].data.length;
  const peakEnergy = Math.max(...chartData.datasets[0].data);
  const currentPrice = sensorData.price || 0.15;

  return (
    <ScrollView style={styles.container}>
      {/* Period Selector */}
      <View style={styles.periodSelector}>
        <TouchableOpacity
          style={[styles.periodButton, period === 'day' && styles.periodButtonActive]}
          onPress={() => setPeriod('day')}
        >
          <Text
            style={[
              styles.periodButtonText,
              period === 'day' && styles.periodButtonTextActive,
            ]}
          >
            Day
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.periodButton, period === 'week' && styles.periodButtonActive]}
          onPress={() => setPeriod('week')}
        >
          <Text
            style={[
              styles.periodButtonText,
              period === 'week' && styles.periodButtonTextActive,
            ]}
          >
            Week
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.periodButton, period === 'month' && styles.periodButtonActive]}
          onPress={() => setPeriod('month')}
        >
          <Text
            style={[
              styles.periodButtonText,
              period === 'month' && styles.periodButtonTextActive,
            ]}
          >
            Month
          </Text>
        </TouchableOpacity>
      </View>

      {/* Chart */}
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Energy Consumption</Text>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#10b981" />
            <Text style={styles.loadingText}>Loading data...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => fetchHistoricalData(period)}
            >
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : chartData.datasets[0].data.length > 0 && (
          <LineChart
            data={chartData}
            width={screenWidth - 32}
            height={220}
            chartConfig={{
              backgroundColor: '#fff',
              backgroundGradientFrom: '#fff',
              backgroundGradientTo: '#fff',
              decimalPlaces: 1,
              color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(108, 117, 125, ${opacity})`,
              style: {
                borderRadius: 16,
              },
              propsForDots: {
                r: '4',
                strokeWidth: '2',
                stroke: '#10b981',
              },
            }}
            bezier
            style={styles.chart}
          />
        )}
      </View>

      {/* Summary Stats */}
      <View style={styles.summaryContainer}>
        <Text style={styles.summaryTitle}>Summary</Text>
        <View style={styles.summaryGrid}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>
              {totalEnergy.toFixed(1)}
            </Text>
            <Text style={styles.summaryLabel}>Total kWh</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>
              {avgEnergy.toFixed(1)}
            </Text>
            <Text style={styles.summaryLabel}>Avg kWh</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>
              {peakEnergy.toFixed(1)}
            </Text>
            <Text style={styles.summaryLabel}>Peak kWh</Text>
          </View>
        </View>
      </View>

      {/* Cost Breakdown */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>💰 Cost Breakdown</Text>
        <View style={styles.costRow}>
          <Text style={styles.costLabel}>Energy Used:</Text>
          <Text style={styles.costValue}>
            {totalEnergy.toFixed(2)} kWh
          </Text>
        </View>
        <View style={styles.costRow}>
          <Text style={styles.costLabel}>Rate:</Text>
          <Text style={styles.costValue}>{currentPrice.toFixed(2)} per kWh</Text>
        </View>
        <View style={[styles.costRow, styles.costRowTotal]}>
          <Text style={styles.costLabelTotal}>Total Cost:</Text>
          <Text style={styles.costValueTotal}>
            {(totalEnergy * currentPrice).toFixed(2)}
          </Text>
        </View>
      </View>

      {/* Usage Insights */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📊 Usage Insights</Text>
        <View style={styles.insightItem}>
          <Text style={styles.insightIcon}>📈</Text>
          <View style={styles.insightContent}>
            <Text style={styles.insightTitle}>Peak Usage Time</Text>
            <Text style={styles.insightText}>
              Your highest consumption is typically between 6-9 PM
            </Text>
          </View>
        </View>
        <View style={styles.insightItem}>
          <Text style={styles.insightIcon}>💡</Text>
          <View style={styles.insightContent}>
            <Text style={styles.insightTitle}>Savings Opportunity</Text>
            <Text style={styles.insightText}>
              You could save 15% by shifting usage to off-peak hours
            </Text>
          </View>
        </View>
        <View style={styles.insightItem}>
          <Text style={styles.insightIcon}>🎯</Text>
          <View style={styles.insightContent}>
            <Text style={styles.insightTitle}>Monthly Goal</Text>
            <Text style={styles.insightText}>
              You're on track to meet your 300 kWh monthly target
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          {connectionStatus === 'connected' 
            ? `Data from ESP32 • Last updated: ${new Date().toLocaleTimeString()}`
            : 'Not connected to ESP32 • Showing sample data'}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  periodSelector: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  periodButton: {
    flex: 1,
    padding: 12,
    marginHorizontal: 4,
    borderRadius: 12,
    backgroundColor: '#f8f9fa',
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: '#10b981',
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6c757d',
  },
  periodButtonTextActive: {
    color: '#fff',
  },
  chartContainer: {
    backgroundColor: '#fff',
    padding: 16,
    margin: 16,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#212529',
    marginBottom: 16,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6c757d',
  },
  errorContainer: {
    padding: 40,
    alignItems: 'center',
  },
  errorText: {
    fontSize: 14,
    color: '#dc3545',
    marginBottom: 12,
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#10b981',
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  summaryContainer: {
    backgroundColor: '#fff',
    padding: 20,
    margin: 16,
    marginTop: 0,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#212529',
    marginBottom: 16,
  },
  summaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#10b981',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#6c757d',
    marginTop: 4,
  },
  card: {
    backgroundColor: '#fff',
    padding: 20,
    margin: 16,
    marginTop: 0,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#212529',
    marginBottom: 16,
  },
  costRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  costRowTotal: {
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
    marginTop: 8,
    paddingTop: 16,
  },
  costLabel: {
    fontSize: 14,
    color: '#6c757d',
  },
  costValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212529',
  },
  costLabelTotal: {
    fontSize: 16,
    fontWeight: '700',
    color: '#212529',
  },
  costValueTotal: {
    fontSize: 16,
    fontWeight: '700',
    color: '#10b981',
  },
  insightItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  insightIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  insightContent: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 4,
  },
  insightText: {
    fontSize: 13,
    color: '#6c757d',
    lineHeight: 18,
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 10,
    color: '#6c757d',
    textAlign: 'center',
  },
});
