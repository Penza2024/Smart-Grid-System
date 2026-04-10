import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import useEnergyStore from '../store/useEnergyStore';

export default function DashboardScreen() {
  const {
    connectionStatus,
    sensorData,
    requestData,
    getCurrentTip,
    rotateTip,
  } = useEnergyStore();

  const [refreshing, setRefreshing] = useState(false);
  const [currentTip, setCurrentTip] = useState('');

  useEffect(() => {
    // Rotate tip every 30 seconds
    setCurrentTip(getCurrentTip());
    const tipInterval = setInterval(() => {
      rotateTip();
      setCurrentTip(getCurrentTip());
    }, 30000);

    return () => clearInterval(tipInterval);
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    requestData();
    setTimeout(() => setRefreshing(false), 1000);
  };

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected':
        return '#10b981';
      case 'connecting':
        return '#f59e0b';
      case 'disconnected':
        return '#6c757d';
      case 'error':
        return '#ef4444';
      default:
        return '#6c757d';
    }
  };

  const getStatusText = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'Live';
      case 'connecting':
        return 'Connecting...';
      case 'disconnected':
        return 'Disconnected';
      case 'error':
        return 'Error';
      default:
        return 'Unknown';
    }
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Status Badge */}
      <View style={styles.statusContainer}>
        <View style={[styles.statusDot, { backgroundColor: getStatusColor() }]} />
        <Text style={styles.statusText}>{getStatusText()}</Text>
      </View>

      {/* Power Card */}
      <View style={styles.powerCard}>
        <Text style={styles.powerValue}>
          {Math.round(sensorData.power)}
          <Text style={styles.powerUnit}>W</Text>
        </Text>
        <Text style={styles.powerLabel}>Current Power Consumption</Text>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{sensorData.voltage.toFixed(1)}</Text>
          <Text style={styles.statLabel}>Voltage (V)</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{sensorData.current.toFixed(3)}</Text>
          <Text style={styles.statLabel}>Current (A)</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{sensorData.pf.toFixed(2)}</Text>
          <Text style={styles.statLabel}>Power Factor</Text>
        </View>
      </View>

      {/* Energy Budget Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>📊 Energy Budget</Text>
          <Text style={styles.budgetStatus}>On Track</Text>
        </View>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${Math.min((sensorData.cost_total / 100) * 100, 100)}%` },
            ]}
          />
        </View>
        <View style={styles.budgetStats}>
          <Text style={styles.budgetText}>
            {sensorData.energy.toFixed(3)} kWh used
          </Text>
          <Text style={styles.budgetText}>
            {(sensorData.cost_h * sensorData.price).toFixed(4)}/h
          </Text>
        </View>
      </View>

      {/* Monthly Summary */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📅 This Month</Text>
        <View style={styles.monthlySummary}>
          <View style={styles.monthlyItem}>
            <Text style={styles.monthlyValue}>{sensorData.energy.toFixed(2)}</Text>
            <Text style={styles.monthlyLabel}>kWh</Text>
          </View>
          <View style={styles.monthlyItem}>
            <Text style={styles.monthlyValue}>
              {sensorData.cost_total.toFixed(2)}
            </Text>
            <Text style={styles.monthlyLabel}>Total Cost</Text>
          </View>
        </View>
      </View>

      {/* System Status */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🖥️ System Status</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{sensorData.freq.toFixed(1)}</Text>
            <Text style={styles.statLabel}>Frequency (Hz)</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{sensorData.vbat.toFixed(2)}</Text>
            <Text style={styles.statLabel}>Battery (V)</Text>
          </View>
        </View>
        <View style={styles.batteryRow}>
          <Text style={styles.batteryText}>
            {Math.round(((sensorData.vbat - 3.0) / (4.2 - 3.0)) * 100)}%
          </Text>
          <View style={styles.batteryBar}>
            <View
              style={[
                styles.batteryFill,
                {
                  width: `${Math.min(
                    Math.max(((sensorData.vbat - 3.0) / (4.2 - 3.0)) * 100, 0),
                    100
                  )}%`,
                },
              ]}
            />
          </View>
          <Text style={styles.batteryText}>4.2V</Text>
        </View>
      </View>

      {/* Energy Tip */}
      <View style={styles.tipCard}>
        <Text style={styles.tipTitle}>💡 Energy Tip</Text>
        <Text style={styles.tipText}>{currentTip}</Text>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          ZESCO Home v{sensorData.fw || '1.0.0'}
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
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    color: '#6c757d',
  },
  powerCard: {
    backgroundColor: '#fff',
    padding: 32,
    margin: 16,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  powerValue: {
    fontSize: 56,
    fontWeight: '800',
    color: '#212529',
  },
  powerUnit: {
    fontSize: 16,
    fontWeight: '400',
    color: '#6c757d',
  },
  powerLabel: {
    fontSize: 12,
    color: '#6c757d',
    marginTop: 8,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginBottom: 16,
  },
  statItem: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 16,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#212529',
  },
  statLabel: {
    fontSize: 11,
    color: '#6c757d',
    marginTop: 4,
    textAlign: 'center',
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6c757d',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 16,
  },
  budgetStatus: {
    fontSize: 12,
    color: '#10b981',
    fontWeight: '600',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#10b981',
    borderRadius: 10,
  },
  budgetStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  budgetText: {
    fontSize: 13,
    color: '#6c757d',
  },
  monthlySummary: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 20,
  },
  monthlyItem: {
    alignItems: 'center',
  },
  monthlyValue: {
    fontSize: 28,
    fontWeight: '800',
    color: '#212529',
  },
  monthlyLabel: {
    fontSize: 12,
    color: '#6c757d',
    marginTop: 4,
  },
  batteryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  batteryText: {
    fontSize: 12,
    color: '#6c757d',
    marginHorizontal: 8,
  },
  batteryBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#f8f9fa',
    borderRadius: 3,
    overflow: 'hidden',
  },
  batteryFill: {
    height: '100%',
    backgroundColor: '#3b82f6',
    borderRadius: 3,
  },
  tipCard: {
    backgroundColor: '#d1fae5',
    padding: 20,
    margin: 16,
    marginTop: 0,
    borderRadius: 20,
  },
  tipTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#059669',
    marginBottom: 8,
  },
  tipText: {
    fontSize: 14,
    color: '#047857',
    lineHeight: 20,
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 10,
    color: '#6c757d',
  },
});
