// Sitedeki betikleri paket türünden bağımsız yükler (CommonJS / ESM ayarı ne olursa olsun).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

export const SITE = fileURLToPath(new URL('..', import.meta.url));

export function loadModule(rel) {
  const code = readFileSync(new URL('../' + rel, import.meta.url), 'utf8');
  const module = { exports: {} };
  vm.runInNewContext(code, { module, exports: module.exports, URLSearchParams, encodeURIComponent, globalThis: {} });
  return module.exports;
}

// config.js modül dışa aktarmaz; globalThis.MINNAK_CONFIG yazar.
export function loadConfig() {
  const code = readFileSync(new URL('../config.js', import.meta.url), 'utf8');
  const sandbox = {};
  sandbox.globalThis = sandbox;
  vm.runInNewContext(code, sandbox);
  return sandbox.MINNAK_CONFIG;
}
