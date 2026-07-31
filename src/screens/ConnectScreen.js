import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { scanAndConnect, destroyBLE, DEVICE_NAME } from '../ble/glockBLE';

const GOLD = '#bb901e';

export default function ConnectScreen({ navigation }) {
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      destroyBLE();
    };
  }, []);

  async function handleConnect() {
    setScanning(true);
    setError('');

    try {
      await scanAndConnect(
        (status) => { },
        (alarm) => { },
        () => { }
      );

      // Navigate to dashboard once connected
      navigation.replace('Dashboard');
    } catch (e) {
      setError(e.message || 'Connection failed');
    } finally {
      setScanning(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>G-LOCK RIDE</Text>
        <Text style={styles.sub}>E-Bike Anti-Theft System</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>CONNECT YOUR DEVICE</Text>
        <Text style={styles.cardText}>
          Make sure your G-Lock Ride device is powered on and within range.
          Tap below to scan and connect via Bluetooth.
        </Text>
      </View>

      {error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      <TouchableOpacity
        style={styles.connectBtn}
        onPress={handleConnect}
        disabled={scanning}
      >
        {scanning ? (
          <ActivityIndicator color="#000" size="large" />
        ) : (
          <Text style={styles.connectBtnText}>SCAN & CONNECT</Text>
        )}
      </TouchableOpacity>

      {scanning && (
        <Text style={styles.scanningText}>Searching for {DEVICE_NAME}...</Text>
      )}

      <View style={styles.footer}>
        <Text style={styles.footerText}>Goldsmith & Company Limited — Gibraltar</Text>
        <Text style={styles.footerText}>Patent No. 2613849.5</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    fontSize: 32,
    fontWeight: '900',
    color: GOLD,
    letterSpacing: 4,
  },
  sub: {
    fontSize: 13,
    color: '#fff',
    letterSpacing: 2,
    marginTop: 5,
  },
  card: {
    backgroundColor: '#111',
    borderRadius: 12,
    padding: 20,
    width: '100%',
    marginBottom: 20,
    borderLeftWidth: 3,
    borderLeftColor: GOLD,
  },
  cardLabel: {
    fontSize: 10,
    color: GOLD,
    letterSpacing: 3,
    marginBottom: 8,
  },
  cardText: {
    fontSize: 14,
    color: '#aaa',
    lineHeight: 20,
  },
  errorCard: {
    backgroundColor: '#1a0000',
    borderRadius: 8,
    padding: 15,
    width: '100%',
    marginBottom: 15,
    borderLeftWidth: 3,
    borderLeftColor: '#ef4444',
  },
  errorText: {
    color: '#ef4444',
    fontSize: 13,
  },
  connectBtn: {
    backgroundColor: GOLD,
    width: '100%',
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  connectBtnText: {
    color: '#000',
    fontWeight: '900',
    fontSize: 16,
    letterSpacing: 2,
  },
  scanningText: {
    color: '#555',
    fontSize: 12,
    marginTop: 15,
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 10,
    color: '#333',
    marginTop: 4,
  },
});
