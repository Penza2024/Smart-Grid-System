import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import useEnergyStore from '../store/useEnergyStore';
import utilityApi from '../services/utilityApi';

export default function NotificationsScreen() {
  const { notifications, clearNotification, clearAllNotifications } = useEnergyStore();
  const [refreshing, setRefreshing] = useState(false);
  const [loadShedding, setLoadShedding] = useState([]);
  const [utilityNotifications, setUtilityNotifications] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [schedule, utilityNotes] = await Promise.all([
        utilityApi.getLoadSheddingSchedule(),
        utilityApi.getNotifications(),
      ]);
      setLoadShedding(schedule);
      setUtilityNotifications(utilityNotes);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'warning':
        return '⚠️';
      case 'error':
        return '❌';
      case 'info':
        return 'ℹ️';
      case 'maintenance':
        return '🔧';
      case 'price_change':
        return '💰';
      default:
        return '🔔';
    }
  };

  const getNotificationColor = (type) => {
    switch (type) {
      case 'warning':
        return '#f59e0b';
      case 'error':
        return '#ef4444';
      case 'info':
        return '#3b82f6';
      case 'maintenance':
        return '#8b5cf6';
      case 'price_change':
        return '#10b981';
      default:
        return '#6c757d';
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Load Shedding Schedule */}
      {loadShedding.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>⚡ Load Shedding Schedule</Text>
            <View style={[styles.badge, { backgroundColor: '#ef4444' }]}>
              <Text style={styles.badgeText}>Stage {loadShedding[0].stage}</Text>
            </View>
          </View>
          {loadShedding.map((event) => (
            <View key={event.id} style={styles.scheduleCard}>
              <View style={styles.scheduleTime}>
                <Text style={styles.scheduleTimeText}>
                  {event.startTime} - {event.endTime}
                </Text>
                <Text style={styles.scheduleDate}>{event.date}</Text>
              </View>
              <View style={styles.scheduleInfo}>
                <Text style={styles.scheduleArea}>{event.area}</Text>
                <View style={[styles.scheduleStatus, { backgroundColor: '#fef3c7' }]}>
                  <Text style={styles.scheduleStatusText}>{event.status}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Utility Notifications */}
      {utilityNotifications.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📢 Utility Announcements</Text>
          {utilityNotifications.map((notification) => (
            <View key={notification.id} style={styles.notificationCard}>
              <View style={styles.notificationHeader}>
                <Text style={styles.notificationIcon}>
                  {getNotificationIcon(notification.type)}
                </Text>
                <View style={styles.notificationContent}>
                  <Text style={styles.notificationTitle}>{notification.title}</Text>
                  <Text style={styles.notificationTime}>
                    {formatTime(notification.timestamp)}
                  </Text>
                </View>
                <View
                  style={[
                    styles.priorityBadge,
                    {
                      backgroundColor:
                        notification.priority === 'high'
                          ? '#fee2e2'
                          : notification.priority === 'medium'
                          ? '#fef3c7'
                          : '#dbeafe',
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.priorityText,
                      {
                        color:
                          notification.priority === 'high'
                            ? '#ef4444'
                            : notification.priority === 'medium'
                            ? '#f59e0b'
                            : '#3b82f6',
                      },
                    ]}
                  >
                    {notification.priority}
                  </Text>
                </View>
              </View>
              <Text style={styles.notificationMessage}>{notification.message}</Text>
            </View>
          ))}
        </View>
      )}

      {/* ESP32 Alerts */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>🏠 Device Alerts</Text>
          {notifications.length > 0 && (
            <TouchableOpacity onPress={clearAllNotifications}>
              <Text style={styles.clearButton}>Clear All</Text>
            </TouchableOpacity>
          )}
        </View>

        {notifications.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>✅</Text>
            <Text style={styles.emptyTitle}>No Alerts</Text>
            <Text style={styles.emptyText}>
              Your energy monitor is running smoothly
            </Text>
          </View>
        ) : (
          notifications.map((notification) => (
            <View key={notification.id} style={styles.notificationCard}>
              <View style={styles.notificationHeader}>
                <Text style={styles.notificationIcon}>
                  {getNotificationIcon(notification.type)}
                </Text>
                <View style={styles.notificationContent}>
                  <Text style={styles.notificationTitle}>{notification.title}</Text>
                  <Text style={styles.notificationTime}>
                    {formatTime(notification.timestamp)}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => clearNotification(notification.id)}
                  style={styles.dismissButton}
                >
                  <Text style={styles.dismissText}>✕</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.notificationMessage}>{notification.message}</Text>
            </View>
          ))
        )}
      </View>

      {/* Energy Tips */}
      <View style={styles.tipSection}>
        <Text style={styles.tipTitle}>💡 Energy Saving Tips</Text>
        <View style={styles.tipCard}>
          <Text style={styles.tipText}>
            During load shedding, unplug sensitive electronics to protect them from
            power surges when electricity returns.
          </Text>
        </View>
        <View style={styles.tipCard}>
          <Text style={styles.tipText}>
            Use off-peak hours (10 PM - 6 AM) for high-energy tasks like laundry and
            dishwashing to save on costs.
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Pull down to refresh • Last updated: Just now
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
  section: {
    backgroundColor: '#fff',
    padding: 20,
    margin: 16,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#212529',
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  clearButton: {
    fontSize: 14,
    color: '#3b82f6',
    fontWeight: '600',
  },
  scheduleCard: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  scheduleTime: {
    marginBottom: 8,
  },
  scheduleTimeText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#212529',
  },
  scheduleDate: {
    fontSize: 12,
    color: '#6c757d',
    marginTop: 2,
  },
  scheduleInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scheduleArea: {
    fontSize: 14,
    color: '#6c757d',
  },
  scheduleStatus: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  scheduleStatusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#f59e0b',
    textTransform: 'capitalize',
  },
  notificationCard: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  notificationIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 2,
  },
  notificationTime: {
    fontSize: 12,
    color: '#6c757d',
  },
  notificationMessage: {
    fontSize: 13,
    color: '#6c757d',
    lineHeight: 18,
    marginLeft: 36,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  dismissButton: {
    padding: 4,
  },
  dismissText: {
    fontSize: 18,
    color: '#6c757d',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#212529',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#6c757d',
    textAlign: 'center',
  },
  tipSection: {
    padding: 20,
    margin: 16,
    marginTop: 0,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#212529',
    marginBottom: 16,
  },
  tipCard: {
    backgroundColor: '#d1fae5',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  tipText: {
    fontSize: 13,
    color: '#047857',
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
