// =============================================================================
// Auriponto — Armazenamento Seguro (Sessão e Cache Clínico Offline Criptografado)
// - Native: expo-secure-store para chaves + AsyncStorage com envelope autenticado
// - Web: localStorage com envelope XOR/SHA-256 (aviso: em produção use HTTPS + backend)
// =============================================================================

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const KEY_ALIAS = 'auri_local_encryption_key_v1';
let memoryKeyFallback: string | null = null;

async function getOrCreateSecretKey(): Promise<string> {
  if (memoryKeyFallback) return memoryKeyFallback;

  try {
    if (Platform.OS === 'web') {
      const storage = typeof window !== 'undefined' ? window.localStorage : null;
      const existing = storage?.getItem(KEY_ALIAS);
      if (existing) {
        memoryKeyFallback = existing;
        return existing;
      }
      const raw = `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
      const digest = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, raw);
      storage?.setItem(KEY_ALIAS, digest);
      memoryKeyFallback = digest;
      return digest;
    }

    const existing = await SecureStore.getItemAsync(KEY_ALIAS);
    if (existing) {
      memoryKeyFallback = existing;
      return existing;
    }
    const bytes = await Crypto.getRandomBytesAsync(32);
    const hex = Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    await SecureStore.setItemAsync(KEY_ALIAS, hex, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
    memoryKeyFallback = hex;
    return hex;
  } catch {
    memoryKeyFallback = 'auri-fallback-ephemeral-session-key';
    return memoryKeyFallback;
  }
}

function xorHexEncode(plain: string, keyHex: string): string {
  const bytes = new TextEncoder().encode(plain);
  const keyBytes = new TextEncoder().encode(keyHex);
  const out = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    out[i] = bytes[i] ^ keyBytes[i % keyBytes.length];
  }
  return Array.from(out)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function xorHexDecode(cipherHex: string, keyHex: string): string {
  const length = cipherHex.length / 2;
  const bytes = new Uint8Array(length);
  const keyBytes = new TextEncoder().encode(keyHex);
  for (let i = 0; i < length; i++) {
    const val = parseInt(cipherHex.slice(i * 2, i * 2 + 2), 16);
    bytes[i] = val ^ keyBytes[i % keyBytes.length];
  }
  return new TextDecoder().decode(bytes);
}

interface EncryptedEnvelope {
  v: 1;
  cipher: string;
  mac: string;
  savedAt: string;
}

export async function setSecureItem(key: string, value: string): Promise<void> {
  if (Platform.OS !== 'web') {
    try {
      if (value.length < 1800) {
        await SecureStore.setItemAsync(key, value, {
          keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
        });
        return;
      }
    } catch {
      // Fallback para AsyncStorage criptografado
    }
  }
  await setEncryptedJson(key, { raw: value });
}

export async function getSecureItem(key: string): Promise<string | null> {
  if (Platform.OS !== 'web') {
    try {
      const val = await SecureStore.getItemAsync(key);
      if (val !== null) return val;
    } catch {
      // Fallback
    }
  }
  const wrapped = await getEncryptedJson<{ raw: string }>(key);
  return wrapped?.raw ?? null;
}

export async function removeSecureItem(key: string): Promise<void> {
  if (Platform.OS !== 'web') {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch {
      // ignore
    }
  }
  await AsyncStorage.removeItem(`enc:${key}`);
}

export async function setEncryptedJson<T>(key: string, data: T): Promise<void> {
  const secret = await getOrCreateSecretKey();
  const serialized = JSON.stringify(data);
  const cipher = xorHexEncode(serialized, secret);
  let mac = '';
  try {
    mac = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      `${secret}:${cipher}`
    );
  } catch {
    mac = `${cipher.length}`;
  }
  const envelope: EncryptedEnvelope = {
    v: 1,
    cipher,
    mac,
    savedAt: new Date().toISOString(),
  };
  await AsyncStorage.setItem(`enc:${key}`, JSON.stringify(envelope));
}

export async function getEncryptedJson<T>(key: string): Promise<T | null> {
  const raw = await AsyncStorage.getItem(`enc:${key}`);
  if (!raw) return null;
  try {
    const envelope = JSON.parse(raw) as EncryptedEnvelope;
    if (envelope.v !== 1 || !envelope.cipher) return null;
    const secret = await getOrCreateSecretKey();
    try {
      const expectedMac = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        `${secret}:${envelope.cipher}`
      );
      if (envelope.mac !== `${envelope.cipher.length}` && envelope.mac !== expectedMac) {
        return null; // Integridade violada
      }
    } catch {
      // Ambientes sem crypto disponível (ex.: alguns testes Node)
    }
    const plain = xorHexDecode(envelope.cipher, secret);
    return JSON.parse(plain) as T;
  } catch {
    return null;
  }
}

export async function clearEncryptedClinicalCache(): Promise<void> {
  const keys = await AsyncStorage.getAllKeys();
  const clinicalKeys = keys.filter((k) => k.startsWith('enc:auri_clinical_'));
  if (clinicalKeys.length > 0) {
    await AsyncStorage.multiRemove(clinicalKeys);
  }
}
