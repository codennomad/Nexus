/**
 * Criptografia E2E do sync. Do "código de sincronização" (frase-segredo) derivamos
 * de forma DETERMINÍSTICA (mesma frase → mesmos valores em qualquer aparelho):
 *  - `workspaceId`  → id público que o servidor usa para agrupar (não decifrável)
 *  - `key` AES-GCM  → chave que só existe nos dispositivos, nunca sai daqui
 * O servidor guarda apenas `{iv, ct}` (ciphertext). Nunca vê os valores.
 */
const enc = new TextEncoder()
const dec = new TextDecoder()

const b64 = (buf: ArrayBuffer | Uint8Array): string =>
  btoa(String.fromCharCode(...new Uint8Array(buf as ArrayBuffer)))
const b64dec = (s: string): Uint8Array =>
  Uint8Array.from(atob(s), (c) => c.charCodeAt(0))
const b64url = (buf: ArrayBuffer): string =>
  b64(buf).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

export interface Workspace {
  workspaceId: string
  key: CryptoKey
}

async function pbkdf2Bits(code: string, salt: string, iterations: number, bits: number): Promise<ArrayBuffer> {
  const base = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveBits'])
  return crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: enc.encode(salt), iterations, hash: 'SHA-256' },
    base,
    bits
  )
}

/** Deriva workspaceId + chave AES-GCM a partir do código de sincronização. */
export async function deriveWorkspace(code: string): Promise<Workspace> {
  const trimmed = code.trim()
  const idBits = await pbkdf2Bits(trimmed, 'nexus-ws-v1', 120_000, 256)
  const workspaceId = b64url(idBits)

  const base = await crypto.subtle.importKey('raw', enc.encode(trimmed), 'PBKDF2', false, ['deriveKey'])
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: enc.encode('nexus-enc-v1'), iterations: 210_000, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  )
  return { workspaceId, key }
}

export async function encryptJSON(key: CryptoKey, obj: unknown): Promise<{ iv: string; ct: string }> {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(obj)))
  return { iv: b64(iv), ct: b64(ct) }
}

export async function decryptJSON<T = unknown>(key: CryptoKey, iv: string, ct: string): Promise<T> {
  const raw = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: b64dec(iv) as unknown as ArrayBuffer },
    key,
    b64dec(ct) as unknown as ArrayBuffer
  )
  return JSON.parse(dec.decode(raw)) as T
}
