// BLE Service — handles all Bluetooth communication with G-Lock Ride device

import { BleManager } from 'react-native-ble-plx';
import { Platform, PermissionsAndroid } from 'react-native';

export const SERVICE_UUID = '4fafc201-1fb5-459e-8fcc-c5c9c331914b';
export const COMMAND_UUID = 'beb5483e-36e1-4688-b7f5-ea07361b26a9';
export const STATUS_UUID = 'beb5483e-36e1-4688-b7f5-ea07361b26a8';
export const DEVICE_NAME = 'G-Lock Ride';

let manager = null;
let connectedDevice = null;

export function initBLE() {
  if (!manager) {
    manager = new BleManager();
  }
  return manager;
}

export function destroyBLE() {
  if (manager) {
    manager.destroy();
    manager = null;
    connectedDevice = null;
  }
}

export async function requestPermissions() {
  if (Platform.OS === 'android') {
    const granted = await PermissionsAndroid.requestMultiple([
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
    ]);
    return Object.values(granted).every(
      (v) => v === PermissionsAndroid.RESULTS.GRANTED
    );
  }
  return true;
}

export async function scanAndConnect(onStatus, onAlarm, onDisconnect) {
  const mgr = initBLE();
  const hasPermission = await requestPermissions();
  if (!hasPermission) {
    throw new Error('Bluetooth permissions denied');
  }

  return new Promise((resolve, reject) => {
    let found = false;

    mgr.startDeviceScan(null, null, async (error, device) => {
      if (error) {
        reject(error);
        return;
      }

      if (
        device.name === DEVICE_NAME ||
        device.name === 'T-Display-S3-Glock' ||
        (device.name && device.name.startsWith('G-Lock'))
      ) {
        if (found) return;
        found = true;
        mgr.stopDeviceScan();

        try {
          connectedDevice = await device.connect();
          await connectedDevice.discoverAllServicesAndCharacteristics();

          // Try to read initial status
          try {
            const statusChar = await connectedDevice.readCharacteristic(STATUS_UUID);
            if (statusChar && statusChar.value) {
              const decoded = base64Decode(statusChar.value);
              onStatus(decoded);
            }
          } catch (e) {
            // Status char might not exist on test firmware — that's OK
          }

          // Monitor status notifications
          try {
            connectedDevice.monitorCharacteristicForService(
              SERVICE_UUID,
              STATUS_UUID,
              (err, char) => {
                if (err) return;
                if (char && char.value) {
                  const decoded = base64Decode(char.value);
                  onStatus(decoded);
                  if (decoded.startsWith('ALARM')) {
                    onAlarm(decoded);
                  }
                }
              }
            );
          } catch (e) {
            // Notifications may not be supported on all firmware
          }

          connectedDevice.onDisconnected(() => {
            connectedDevice = null;
            onDisconnect();
          });

          resolve(connectedDevice);
        } catch (e) {
          reject(e);
        }
      }
    });

    // Timeout after 15 seconds
    setTimeout(() => {
      if (!found) {
        mgr.stopDeviceScan();
        reject(new Error('G-Lock Ride not found. Make sure the device is powered on.'));
      }
    }, 15000);
  });
}

export async function sendCommand(cmd) {
  if (!connectedDevice) {
    throw new Error('Not connected to device');
  }

  try {
    const encoded = base64Encode(cmd);
    await connectedDevice.writeCharacteristicWithResponseForService(
      SERVICE_UUID,
      COMMAND_UUID,
      encoded
    );
    return true;
  } catch (e) {
    // Try writing to the status characteristic as fallback (test firmware)
    try {
      const encoded = base64Encode(cmd);
      await connectedDevice.writeCharacteristicWithResponseForService(
        SERVICE_UUID,
        STATUS_UUID,
        encoded
      );
      return true;
    } catch (e2) {
      throw e;
    }
  }
}

export async function disconnect() {
  if (connectedDevice) {
    try {
      await connectedDevice.cancelConnection();
    } catch (e) {}
    connectedDevice = null;
  }
}

// Base64 helpers
function base64Decode(str) {
  if (!str) return '';
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let result = '';
  let i = 0;
  str = str.replace(/[^A-Za-z0-9+/]/g, '');
  while (i < str.length) {
    const a = chars.indexOf(str[i++]);
    const b = chars.indexOf(str[i++]);
    const c = chars.indexOf(str[i++]);
    const d = chars.indexOf(str[i++]);
    const n1 = (a << 2) | (b >> 4);
    const n2 = ((b & 15) << 4) | (c >> 2);
    const n3 = ((c & 3) << 6) | d;
    result += String.fromCharCode(n1);
    if (c !== 64) result += String.fromCharCode(n2);
    if (d !== 64) result += String.fromCharCode(n3);
  }
  return result;
}

function base64Encode(str) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let result = '';
  let i = 0;
  while (i < str.length) {
    const a = str.charCodeAt(i++);
    const b = i < str.length ? str.charCodeAt(i++) : NaN;
    const c = i < str.length ? str.charCodeAt(i++) : NaN;
    result += chars[a >> 2];
    result += chars[((a & 3) << 4) | (b >> 4 || 0)];
    result += isNaN(b) ? '=' : chars[((b & 15) << 2) | (c >> 6 || 0)];
    result += isNaN(c) ? '=' : chars[c & 63];
  }
  return result;
}
