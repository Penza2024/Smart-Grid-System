import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import useEnergyStore from '../store/useEnergyStore';

export default function SettingsScreen() {
  const {
    esp32Ip,
    esp32Token,
    connectionStatus,
    connectToESP32,
    disconnectFromESP32,
    updatePrice,
    updateMaxPower,
    sensorData,
  } = useEnergyStore();

  const [ip, setIp] = useState(esp32Ip || '');
  const [token, setToken] = useState(esp32Token || '');
  const [price, setPrice] = useState(sensorData.price.toString());
  const [maxPower, setMaxPower] = useState(sensorData.max_power.toString());

  const handleConnect = () => {
    if (!ip || !token) {
      Alert.alert('Error', 'Please enter both IP address and token');
      return;
    }
    connectToESP32(ip, token);
  };

  const handleDisconnect = () => {
    disconnectFromESP32();
  };

  const handleUpdatePrice = () => {
    const priceValue = parseFloat(price);
    if (isNaN(priceValue) || priceValue < 0.001 || priceValue > 10) {
      Alert.alert('Error', 'Price must be between 0.001 and 10.0');
      return;
    }
    updatePrice(priceValue);
    Alert.alert('Success', 'Price updated successfully');
  };

  const handleUpdateMaxPower = () => {
    const powerValue = parseFloat(maxPower);
    if (isNaN(powerValue) || powerValue < 100 || powerValue > 22000) {
      Alert.alert('Error', 'Max power must be between 100 and 22000 watts');
      return;
    }
    updateMaxPower(powerValue);
    Alert.alert('Success', 'Max power updated successfully');
  };

  return (
    <ScrollView style={styles.container}>
      {/* ESP32 Connection */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ESP32 Connection</Text>
        
        <Text style={styles.label}>IP Address</Text>
        <TextInput
          style={styles.input}
          value={ip}
          onChangeText={setIp}
          placeholder="192.168.1.100"
          keyboardType="numeric"
          autoCapitalize="none"
        />

        <Text style={styles.label}>Authentication Token</Text>
        <TextInput
          style={styles.input}
          value={token}
          onChangeText={setToken}
          placeholder="Enter token from ESP32"
          autoCapitalize="none"
          secureTextEntry
        />

        <View style={styles.buttonRow}>
          {connectionStatus === 'connected' ? (
            <TouchableOpacity
              style={[styles.button, styles.buttonDanger]}
              onPress={handleDisconnect}
            >
              <Text style={styles.buttonText}>Disconnect</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.button, styles.buttonPrimary]}
              onPress={handleConnect}
            >
              <Text style={styles.buttonText}>
                {connectionStatus === 'connecting' ? 'Connecting...' : 'Connect'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.statusBadge}>
          <Text style={styles.statusLabel}>Status:</Text>
          <Text
            style={[
              styles.statusValue,
              connectionStatus === 'connected' && styles.statusConnected,
              connectionStatus === 'error' && styles.statusError,
            ]}
          >
            {connectionStatus}
          </Text>
        </View>
      </View>

      {/* Energy Configuration */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Energy Configuration</Text>

        <Text style={styles.label}>Energy Price (per kWh)</Text>
        <TextInput
          style={styles.input}
          value={price}
          onChangeText={setPrice}
          placeholder="0.15"
          keyboardType="decimal-pad"
        />
        <TouchableOpacity
          style={[styles.button, styles.buttonSecondary]}
          onPress={handleUpdatePrice}
          disabled={connectionStatus !== 'connected'}
        >
          <Text style={styles.buttonText}>Update Price</Text>
        </TouchableOpacity>

        <Text style={styles.label}>Max Power Threshold (W)</Text>
        <TextInput
          style={styles.input}
          value={maxPower}
          onChangeText={setMaxPower}
          placeholder="2200"
          keyboardType="numeric"
        />
        <TouchableOpacity
          style={[styles.button, styles.buttonSecondary]}
          onPress={handleUpdateMaxPower}
          disabled={connectionStatus !== 'connected'}
        >
          <Text style={styles.buttonText}>Update Max Power</Text>
        </TouchableOpacity>
      </View>

      {/* Device Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Device Information</Text>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Device Name:</Text>
          <Text style={styles.infoValue}>{sensorData.name}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Firmware Version:</Text>
          <Text style={styles.infoValue}>{sensorData.fw}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Current Price:</Text>
          <Text style={styles.infoValue}>{sensorData.price.toFixed(3)}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Max Power:</Text>
          <Text style={styles.infoValue}>{sensorData.max_power}W</Text>
        </View>
      </View>

      {/* Help */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Help</Text>
        <Text style={styles.helpText}>
          To find your ESP32 IP address and token:
        </Text>
        <Text style={styles.helpText}>
          1. Connect to the same WiFi network as your ESP32
        </Text>
        <Text style={styles.helpText}>
          2. Check your router's connected devices list
        </Text>
        <Text style={styles.helpText}>
          3. The token is displayed on the ESP32 serial console at boot
        </Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>ZESCO Home v1.0.0</Text>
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
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#212529',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6c757d',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    color: '#212529',
  },
  buttonRow: {
    marginTop: 16,
  },
  button: {
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  buttonPrimary: {
    backgroundColor: '#10b981',
  },
  buttonSecondary: {
    backgroundColor: '#3b82f6',
  },
  buttonDanger: {
    backgroundColor: '#ef4444',
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
  },
  statusLabel: {
    fontSize: 14,
    color: '#6c757d',
    marginRight: 8,
  },
  statusValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6c757d',
    textTransform: 'capitalize',
  },
  statusConnected: {
    color: '#10b981',
  },
  statusError: {
    color: '#ef4444',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f8f9fa',
  },
  infoLabel: {
    fontSize: 14,
    color: '#6c757d',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212529',
  },
  helpText: {
    fontSize: 13,
    color: '#6c757d',
    lineHeight: 20,
    marginBottom: 8,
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
