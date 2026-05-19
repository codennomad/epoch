const enc = new TextEncoder()
const dec = new TextDecoder()

export const b64enc = (buf: ArrayBuffer | Uint8Array): string =>
  btoa(String.fromCharCode(...new Uint8Array(buf instanceof ArrayBuffer ? buf : buf)))

export const b64dec = (s: string): Uint8Array<ArrayBuffer> =>
  new Uint8Array(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer as ArrayBuffer)

function toArrayBuffer(u: Uint8Array): Uint8Array<ArrayBuffer> {
  return new Uint8Array(u.buffer instanceof ArrayBuffer ? u.buffer : u.buffer.slice(0)) as Uint8Array<ArrayBuffer>
}

export async function deriveKey(pin: string, salt: Uint8Array): Promise<CryptoKey> {
  const km = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: toArrayBuffer(salt), iterations: 210_000, hash: 'SHA-256' },
    km,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

export async function deriveHmacKey(pin: string, salt: Uint8Array): Promise<CryptoKey> {
  const km = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: toArrayBuffer(salt), iterations: 210_000, hash: 'SHA-256' },
    km,
    { name: 'HMAC', hash: 'SHA-256', length: 256 },
    false,
    ['sign', 'verify'],
  )
}

export async function computeHmac(hmacKey: CryptoKey, data: string): Promise<string> {
  const sig = await crypto.subtle.sign('HMAC', hmacKey, enc.encode(data))
  return b64enc(sig)
}

export async function verifyHmac(
  hmacKey: CryptoKey,
  data: string,
  expected: string,
): Promise<boolean> {
  try {
    return await crypto.subtle.verify('HMAC', hmacKey, b64dec(expected) as BufferSource, enc.encode(data))
  } catch {
    return false
  }
}

export async function encrypt(
  key: CryptoKey,
  plaintext: string,
): Promise<{ iv: string; ct: string }> {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(plaintext))
  return { iv: b64enc(iv), ct: b64enc(ct) }
}

export async function decrypt(key: CryptoKey, iv64: string, ct64: string): Promise<string> {
  const raw = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: b64dec(iv64) as BufferSource },
    key,
    b64dec(ct64) as BufferSource,
  )
  return dec.decode(raw)
}

export function randomSalt(): string {
  return b64enc(crypto.getRandomValues(new Uint8Array(32)))
}
