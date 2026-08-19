/**
 * 零依赖加解密与鉴权原语（Web Crypto）。
 * - hashPassword / verifyPassword：PBKDF2 + 随机盐（不可逆哈希）
 * - signToken / verifyToken：无状态派生令牌（HMAC-SHA256）
 * - encryptSecret / decryptSecret：AES-256-GCM 信封加密（可逆加密）
 * 仅依赖运行时全局 `crypto.subtle` 与 `btoa/atob`，四平台通用。
 */

const encoder = new TextEncoder();
const decoder = new TextDecoder();

/* ---------------- 编解码工具 ---------------- */

export function bufToHex(buf) {
  const bytes = new Uint8Array(buf);
  let out = '';
  for (const b of bytes) out += b.toString(16).padStart(2, '0');
  return out;
}

export function hexToBytes(hex) {
  const clean = String(hex).trim();
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  return bytes;
}

export function bufToBase64(buf) {
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

export function base64ToBuf(str) {
  const bin = atob(str);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

/** 常量时间比较两个十六进制字符串（避免时序侧信道）。 */
export function timingSafeEqualHex(a, b) {
  const ba = hexToBytes(a);
  const bb = hexToBytes(b);
  if (ba.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < ba.length; i++) diff |= ba[i] ^ bb[i];
  return diff === 0;
}

/** 生成随机十六进制 nonce（长度 32）。 */
export function randomNonce() {
  return bufToHex(crypto.getRandomValues(new Uint8Array(16)));
}

/* ---------------- 密码哈希（PBKDF2） ---------------- */

/**
 * 生成 `saltHex:hashHex` 格式的 PBKDF2 哈希。
 * @param {string} password
 * @param {string} [saltHex] 传入则复用该盐（用于校验），否则随机生成。
 */
export async function hashPassword(password, saltHex) {
  const salt = saltHex ? hexToBytes(saltHex) : crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 120_000, hash: 'SHA-256' },
    keyMaterial,
    256,
  );
  return `${bufToHex(salt)}:${bufToHex(new Uint8Array(bits))}`;
}

/** 校验密码是否匹配存储的哈希。 */
export async function verifyPassword(password, stored) {
  const [saltHex] = String(stored).split(':');
  if (!saltHex) return false;
  const candidate = await hashPassword(password, saltHex);
  return timingSafeEqualHex(candidate, stored);
}

/* ---------------- 无状态派生令牌（HMAC） ---------------- */

async function importHmacKey(secret) {
  return crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

/**
 * 签发令牌：`expiresAt:nonce:signature`，签名密钥派生自密码哈希（无状态，无需存 session）。
 * @param {string} passwordHash
 * @param {number} expiresAt 毫秒时间戳
 * @param {string} nonce
 */
export async function signToken(passwordHash, expiresAt, nonce) {
  const key = await importHmacKey(passwordHash);
  const data = encoder.encode(`${expiresAt}:${nonce}`);
  const sig = await crypto.subtle.sign('HMAC', key, data);
  return `${expiresAt}:${nonce}:${bufToHex(new Uint8Array(sig))}`;
}

/** 校验令牌：验签 + 判断是否过期。 */
export async function verifyToken(passwordHash, token) {
  const parts = String(token).split(':');
  if (parts.length !== 3) return false;
  const [expiresAt, nonce, sigHex] = parts;
  if (!Number.isFinite(Number(expiresAt)) || Number(expiresAt) < Date.now()) return false;
  try {
    const key = await importHmacKey(passwordHash);
    const data = encoder.encode(`${expiresAt}:${nonce}`);
    return await crypto.subtle.verify('HMAC', key, hexToBytes(sigHex), data);
  } catch {
    return false;
  }
}

/* ---------------- AES-256-GCM 信封加密 ---------------- */

/** 由 ENCRYPTION_KEY 派生 256 位 AES 密钥（SHA-256 拉伸）。 */
async function importAesKey(masterKey) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(String(masterKey)));
  return crypto.subtle.importKey('raw', digest, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

/**
 * 加密明文，返回 `base64(iv):base64(ciphertext+tag)`。
 * @param {string} plaintext
 * @param {string} masterKey ENCRYPTION_KEY
 */
export async function encryptSecret(plaintext, masterKey) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await importAesKey(masterKey);
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoder.encode(plaintext));
  return `${bufToBase64(iv)}:${bufToBase64(new Uint8Array(cipher))}`;
}

/**
 * 解密密文。
 * @param {string} payload `base64(iv):base64(ciphertext+tag)`
 * @param {string} masterKey ENCRYPTION_KEY
 */
export async function decryptSecret(payload, masterKey) {
  const [ivB64, cipherB64] = String(payload).split(':');
  if (!ivB64 || !cipherB64) throw new Error('Invalid encrypted payload');
  const key = await importAesKey(masterKey);
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: base64ToBuf(ivB64) },
    key,
    base64ToBuf(cipherB64),
  );
  return decoder.decode(plain);
}
