import {
  deriveKey,
  deriveHmacKey,
  encrypt,
  decrypt,
  computeHmac,
  verifyHmac,
  randomSalt,
  b64dec,
} from './crypto'
import type { EpochVault, VaultMeta } from '@/types'

const VAULT_KEY = 'epoch_vault_v1'
const HMAC_KEY_STORAGE = 'epoch_hmac_v1'

export const DEFAULT_VAULT: EpochVault = {
  notes: [],
  settings: {
    autoLockMinutes: 5,
    defaultCategory: 'tech',
  },
}

export function vaultExists(): boolean {
  return !!localStorage.getItem(VAULT_KEY)
}

function loadRaw(): (VaultMeta & { hmac?: string; hmacSalt?: string }) | null {
  try {
    return JSON.parse(localStorage.getItem(VAULT_KEY) ?? 'null')
  } catch {
    return null
  }
}

export async function initVault(pin: string): Promise<CryptoKey> {
  const salt = randomSalt()
  const hmacSalt = randomSalt()
  const key = await deriveKey(pin, b64dec(salt))
  const hmacKey = await deriveHmacKey(pin, b64dec(hmacSalt))
  const { iv, ct } = await encrypt(key, JSON.stringify(DEFAULT_VAULT))
  const hmac = await computeHmac(hmacKey, iv + ct)
  localStorage.setItem(VAULT_KEY, JSON.stringify({ salt, hmacSalt, iv, ct, hmac }))
  localStorage.setItem(HMAC_KEY_STORAGE, hmacSalt)
  return key
}

export async function openVault(
  pin: string,
): Promise<{ key: CryptoKey; vault: EpochVault; hmacKey: CryptoKey }> {
  const raw = loadRaw()
  if (!raw) throw new Error('Vault not found')

  const hmacSalt = raw.hmacSalt ?? localStorage.getItem(HMAC_KEY_STORAGE) ?? raw.salt
  const hmacKey = await deriveHmacKey(pin, b64dec(hmacSalt))

  if (raw.hmac) {
    const valid = await verifyHmac(hmacKey, raw.iv + raw.ct, raw.hmac)
    if (!valid) throw new Error('Vault integrity check failed — possible tampering detected')
  }

  const key = await deriveKey(pin, b64dec(raw.salt))
  const plain = await decrypt(key, raw.iv, raw.ct)
  const vault = JSON.parse(plain) as EpochVault
  return { key, vault, hmacKey }
}

export async function saveVault(
  key: CryptoKey,
  hmacKey: CryptoKey,
  vault: EpochVault,
): Promise<void> {
  const raw = loadRaw()
  if (!raw) throw new Error('No vault meta')
  const { iv, ct } = await encrypt(key, JSON.stringify(vault))
  const hmac = await computeHmac(hmacKey, iv + ct)
  localStorage.setItem(VAULT_KEY, JSON.stringify({ salt: raw.salt, hmacSalt: raw.hmacSalt, iv, ct, hmac }))
}

export async function reencryptVault(
  newPin: string,
  vault: EpochVault,
): Promise<{ key: CryptoKey; hmacKey: CryptoKey }> {
  const salt = randomSalt()
  const hmacSalt = randomSalt()
  const key = await deriveKey(newPin, b64dec(salt))
  const hmacKey = await deriveHmacKey(newPin, b64dec(hmacSalt))
  const { iv, ct } = await encrypt(key, JSON.stringify(vault))
  const hmac = await computeHmac(hmacKey, iv + ct)
  localStorage.setItem(VAULT_KEY, JSON.stringify({ salt, hmacSalt, iv, ct, hmac }))
  localStorage.setItem(HMAC_KEY_STORAGE, hmacSalt)
  return { key, hmacKey }
}

export function destroyVault(): void {
  localStorage.removeItem(VAULT_KEY)
  localStorage.removeItem(HMAC_KEY_STORAGE)
}

export function exportPlain(vault: EpochVault): string {
  return JSON.stringify({ version: 1, vault, exportedAt: new Date().toISOString() }, null, 2)
}
