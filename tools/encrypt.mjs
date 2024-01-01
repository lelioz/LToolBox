// 用 vault-key.json 裡的公鑰加密一個檔案（不需要密碼）。
// 用法：node tools/encrypt.mjs <vault-key.json> <輸入檔> <輸出 .enc 檔>
import { readFileSync, writeFileSync } from 'node:fs';
const { subtle } = globalThis.crypto;
const b64 = (buf) => Buffer.from(buf).toString('base64');

const [keyPath, inPath, outPath] = process.argv.slice(2);
if (!keyPath || !inPath || !outPath) {
  console.error('usage: node tools/encrypt.mjs <vault-key.json> <input> <output.enc>');
  process.exit(1);
}
const vault = JSON.parse(readFileSync(keyPath, 'utf8'));
const pub = await subtle.importKey('spki', Buffer.from(vault.pub, 'base64'),
  { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['encrypt']);
const aes = await subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']);
const iv = crypto.getRandomValues(new Uint8Array(12));
const ct = await subtle.encrypt({ name: 'AES-GCM', iv }, aes, readFileSync(inPath));
const k = await subtle.encrypt({ name: 'RSA-OAEP' }, pub, await subtle.exportKey('raw', aes));
writeFileSync(outPath, JSON.stringify({ v: 1, k: b64(k), iv: b64(iv), ct: b64(ct) }));
console.log(`encrypted ${inPath} -> ${outPath}`);
