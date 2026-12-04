const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
function compile(file, imports = {}, extra = {}) {
  const module = { exports: {} };
  const source = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  vm.runInNewContext(source, { module, exports: module.exports, require: key => {
    assert.ok(Object.hasOwn(imports, key), 'Unexpected import ' + key); return imports[key];
  }, Request, Response, Headers, URL, TextDecoder, Uint8Array, AbortController, AbortSignal,
  setTimeout, clearTimeout, ...extra });
  return module.exports;
}
(async () => {
  let calls = 0;
  const io = compile('src/lib/runtime/bounded-io.ts', {}, { fetch: () => { calls++; return new Promise(() => {}); } });
  const controller = new AbortController();
  let start = performance.now();
  const result = io.boundedFetch('https://cancel.invalid', { signal: controller.signal }, { timeoutMs: 2000 });
  controller.abort();
  await assert.rejects(result, error => error.status === 504);
  assert.ok(performance.now() - start < 500, 'Caller cancellation wins even when fetch ignores it');
  const aborted = new AbortController(); aborted.abort();
  const before = calls;
  await assert.rejects(io.boundedFetch('https://cancel.invalid', { signal: aborted.signal }), error => error.status === 504);
  assert.equal(calls, before, 'No network call after caller deadline already elapsed');
  let now = 0, count = 0, rejectLoad, resolveLoad;
  const { createPricingRatesCache } = compile('src/lib/runtime/pricing-rates.ts', { './bounded-io': {} });
  const data = { date: '2026-12-04', rates: { GBP: 0.8 } };
  let broken = false;
  const get = createPricingRatesCache(() => {
    count++;
    return new Promise((resolve, reject) => { resolveLoad = resolve; rejectLoad = reject; });
  }, () => now);
  const first = Array.from({ length: 48 }, () => get());
  await Promise.resolve(); assert.equal(count, 1, '48 callers share one upstream');
  resolveLoad(data);
  for (const answer of await Promise.all(first)) { assert.equal(answer.data, data); assert.equal(answer.stale, false); }
  await get(); assert.equal(count, 1, 'Fresh cache avoids network');
  now = 86_400_001;
  const expired = get(); await Promise.resolve(); rejectLoad(Error('offline'));
  assert.equal((await expired).stale, true, 'Stale rates survive provider outage');
  await get(); assert.equal(count, 2, 'Cooldown suppresses repeated failed network calls');
  now += 30_001;
  const recovered = get(); await Promise.resolve(); resolveLoad(data);
  assert.equal((await recovered).stale, false, 'Retry recovers after cooldown');
  now += 7 * 86_400_000 + 1;
  const tooOld = get(); await Promise.resolve(); rejectLoad(Error('offline'));
  await assert.rejects(tooOld, /unavailable/, 'Over-age cache is rejected');
  let coldCalls = 0;
  const cold = createPricingRatesCache(async () => { coldCalls++; throw Error('offline'); }, () => now);
  await assert.rejects(cold(), /unavailable/);
  await assert.rejects(cold(), /unavailable/);
  assert.equal(coldCalls, 1, 'Cold failure uses cooldown and does not invent fallback rates');
  console.log('Passed v34: immediate caller abort, pre-aborted requests, 48-call deduplication, fresh/stale cache, cooldown, recovery and stale expiry.');
})().catch(error => { console.error(error); process.exitCode = 1; });
