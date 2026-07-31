import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const GOLD = '#bb901e';

export default function SplashScreen({ navigation }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace('Onboarding');
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.logoContainer}>
        <Text style={styles.gLogo}>G</Text>
        <Text style={styles.gLock}>G-LOCK</Text>
        <Text style={styles.tagline}>YOUR FACE IS THE KEY</Text>
      </View>
      <View style={styles.footerContainer}>
        <Text style={styles.patent}>Patent Pending — UK IPO No. 2613849.5</Text>
        <Text style={styles.company}>Goldsmith & Company Limited — Gibraltar</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
  },
  gLogo: {
    fontSize: 80,
    fontWeight: '900',
    color: GOLD,
  },
  gLock: {
    fontSize: 32,
    fontWeight: '900',
    color: GOLD,
    letterSpacing: 8,
    marginTop: 10,
  },
  tagline: {
    fontSize: 13,
    color: '#fff',
    letterSpacing: 4,
    marginTop: 8,
  },
  footerContainer: {
    position: 'absolute',
    bottom: 50,
    alignItems: 'center',
  },
  patent: {
    fontSize: 10,
    color: '#555',
  },
  company: {
    fontSize: 10,
    color: '#333',
    marginTop: 4,
  },
});
