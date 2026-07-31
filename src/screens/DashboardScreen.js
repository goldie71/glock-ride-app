import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { sendCommand, disconnect, destroyBLE, DEVICE_NAME } from '../ble/glockBLE';

const GOLD = '#bb901e';

export default function DashboardScreen({ navigation }) {
  const [deviceStatus, setDeviceStatus] = useState('CONNECTED');
  const [statusDetail, setStatusDetail] = useState('Device ready');
  const [armed, setArmed] = useState(false);
  const [alarmHistory, setAlarmHistory] = useState([]);
  const [lastCommand, setLastCommand] = useState('');

  useEffect(() => {
    // Set up callbacks via the BLE module
    // The status updates come through the monitor set up in scanAndConnect
    // For now we use local state
  }, []);

  function logAlarm(msg) {
    const time = new Date().toLocaleTimeString();
    setAlarmHistory((prev) => [{ msg, time, id: Date.now() }, ...prev].slice(0, 20));
  }

  async function handleArm() {
    try {
      await sendCommand('ARM');
      setArmed(true);
      setDeviceStatus('ARMED');
      setStatusDetail('Vehicle immobilised — motor circuit broken');
      setLastCommand('ARM sent at ' + new Date().toLocaleTimeString());
    } catch (e) {
      Alert.alert('Command Failed', e.message);
    }
  }

  async function handleDisarm() {
    try {
      await sendCommand('DISARM');
      setArmed(false);
      setDeviceStatus('DISARMED');
      setStatusDetail('Vehicle released — motor circuit complete');
      setLastCommand('DISARM sent at ' + new Date().toLocaleTimeString());
    } catch (e) {
      Alert.alert('Command Failed', e.message);
    }
  }

  async function handleDisconnect() {
    await disconnect();
    destroyBLE();
    navigation.replace('Connect');
  }

  const statusColor = deviceStatus === 'ARMED' ? '#ef4444'
    : deviceStatus === 'DISARMED' ? '#22c55e'
    : deviceStatus.startsWith('ALARM') ? '#ef4444'
    : '#555';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.logo}>G-LOCK RIDE</Text>
          <Text style={styles.sub}>Dashboard</Text>
        </View>

        {/* Connection Status */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>CONNECTION</Text>
          <View style={styles.statusRow}>
            <View style={[styles.statusDot, { backgroundColor: '#22c55e' }]} />
            <Text style={styles.connectedText}>CONNECTED</Text>
          </View>
          <Text style={styles.muted}>{DEVICE_NAME}</Text>
        </View>

        {/* Device Status */}
        <View style={[styles.card, { borderLeftColor: statusColor }]}>
          <Text style={styles.cardLabel}>DEVICE STATUS</Text>
          <Text style={[styles.deviceStatus, { color: statusColor }]}>
            {deviceStatus}
          </Text>
          <Text style={styles.muted}>{statusDetail}</Text>
        </View>

        {/* Control Buttons */}
        <View style={styles.controlRow}>
          <TouchableOpacity
            style={[styles.controlBtn, { backgroundColor: '#ef4444' }]}
            onPress={handleArm}
            disabled={armed}
          >
            <Text style={styles.controlBtnIcon}>🔒</Text>
            <Text style={styles.controlBtnText}>ARM</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlBtn, { backgroundColor: '#22c55e' }]}
            onPress={handleDisarm}
            disabled={!armed}
          >
            <Text style={styles.controlBtnIcon}>🔓</Text>
            <Text style={styles.controlBtnText}>DISARM</Text>
          </TouchableOpacity>
        </View>

        {lastCommand ? (
          <Text style={styles.lastCommand}>{lastCommand}</Text>
        ) : null}

        {/* Alarm History */}
        {alarmHistory.length > 0 && (
          <View style={styles.alarmSection}>
            <Text style={styles.cardLabel}>ALARM HISTORY</Text>
            {alarmHistory.map((item) => (
              <View key={item.id} style={styles.alarmItem}>
                <Text style={styles.alarmMsg}>{item.msg}</Text>
                <Text style={styles.muted}>{item.time}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Disconnect */}
        <TouchableOpacity
          style={styles.disconnectBtn}
          onPress={handleDisconnect}
        >
          <Text style={styles.disconnectText}>DISCONNECT</Text>
        </TouchableOpacity>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Goldsmith & Company Limited — Gibraltar</Text>
          <Text style={styles.footerText}>Patent No. 2613849.5 — Inventors: Shane & Alexis Goldsmith</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 60,
  },
  header: {
    alignItems: 'center',
    marginBottom: 25,
    marginTop: 20,
  },
  logo: {
    fontSize: 28,
    fontWeight: '900',
    color: GOLD,
    letterSpacing: 4,
  },
  sub: {
    fontSize: 12,
    color: '#555',
    letterSpacing: 2,
    marginTop: 4,
  },
  card: {
    backgroundColor: '#111',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: GOLD,
  },
  cardLabel: {
    fontSize: 10,
    color: GOLD,
    letterSpacing: 3,
    marginBottom: 8,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  connectedText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#22c55e',
  },
  deviceStatus: {
    fontSize: 28,
    fontWeight: '900',
    marginBottom: 4,
  },
  muted: {
    fontSize: 12,
    color: '#555',
    marginTop: 4,
  },
  controlRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
    gap: 12,
  },
  controlBtn: {
    flex: 1,
    paddingVertical: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlBtnIcon: {
    fontSize: 28,
    marginBottom: 6,
  },
  controlBtnText: {
    color: '#000',
    fontWeight: '900',
    fontSize: 16,
    letterSpacing: 2,
  },
  lastCommand: {
    fontSize: 11,
    color: '#444',
    textAlign: 'center',
    marginTop: 12,
  },
  alarmSection: {
    marginTop: 20,
  },
  alarmItem: {
    backgroundColor: '#111',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#ef4444',
  },
  alarmMsg: {
    color: '#ef4444',
    fontWeight: '700',
    fontSize: 14,
  },
  disconnectBtn: {
    backgroundColor: '#1a0000',
    borderWidth: 1,
    borderColor: '#ef4444',
    width: '100%',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  disconnectText: {
    color: '#ef4444',
    fontWeight: '700',
    fontSize: 14,
    letterSpacing: 2,
  },
  footer: {
    alignItems: 'center',
    marginTop: 30,
  },
  footerText: {
    fontSize: 10,
    color: '#333',
    textAlign: 'center',
    marginTop: 4,
  },
});
