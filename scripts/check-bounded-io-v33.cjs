// Fault injection: hung headers/bodies, ignored cancellation, concurrency and byte limits.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const http = require('node:http');
const exportsObject = {};
let upstream = globalThis.fetch;
const code = ts.transpileModule(fs.readFileSync('src/lib/runtime/bounded-io.ts', 'utf8'), {
  compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022}
}).outputText;
vm.runInNewContext(code, {exports: exportsObject, Request, Response, Headers, URL, TextDecoder,
  Uint8Array, AbortController, AbortSignal, setTimeout, clearTimeout, fetch: (...args) => upstream(...args)});
const {boundedFetch, readLimitedJson} = exportsObject;
const never = () => new Promise(() => {});
(async () => {
  upstream = never; // An API/SDK ignoring AbortSignal still cannot hold the caller forever.
  let start = performance.now();
  await assert.rejects(boundedFetch('https://test.invalid', {}, {timeoutMs: 40}), e => e.status === 504);
  assert.ok(performance.now() - start < 500);
  upstream = async () => new Response(new ReadableStream({pull: never, cancel: never}));
  await assert.rejects(boundedFetch('https://test.invalid', {}, {timeoutMs: 40}), e => e.status === 504);
  let consumed = false;
  upstream = async () => new Response(new ReadableStream({start(c) {c.enqueue(new TextEncoder().encode('{}')); c.close(); consumed = true;}}), {status: 500});
  const failed = await boundedFetch('https://test.invalid');
  assert.equal(failed.status, 500); assert.ok(consumed); assert.equal(await failed.text(), '{}');
  upstream = async () => new Response('x'.repeat(100));
  await assert.rejects(boundedFetch('https://test.invalid', {}, {maxBytes: 10}), e => e.status === 502);
  upstream = never;
  const inflight = Array.from({length: 8}, () => boundedFetch('https://busy.invalid', {}, {timeoutMs: 80}).catch(e => e.status));
  await assert.rejects(boundedFetch('https://busy.invalid'), e => e.status === 503);
  const background = Array.from({length: 2}, () => boundedFetch('https://other.invalid', {}, {background: true, timeoutMs: 80}).catch(e => e.status));
  await assert.rejects(boundedFetch('https://other.invalid', {}, {background: true}), e => e.status === 503);
  await Promise.all([...inflight, ...background]);
  upstream = async () => new Response('{}');
  assert.equal((await boundedFetch('https://busy.invalid')).status, 200, 'Slots recover after timeouts');
  const stalled = new Request('http://localhost', {method: 'POST', body: new ReadableStream({pull: never, cancel: never}), duplex: 'half'});
  await assert.rejects(readLimitedJson(stalled, 100, 40), e => e.status === 408);
  await assert.rejects(readLimitedJson(new Request('http://localhost', {method:'POST', body:'x'.repeat(101)}), 100), e => e.status === 413);
  assert.equal((await readLimitedJson(new Request('http://localhost', {method:'POST', body:'{"ok":true}'}))).ok, true);
  // A real TCP upstream that flushes headers then never finishes the body.
  const server = http.createServer((req, res) => {res.writeHead(200, {'content-type':'application/json'});res.write('{');});
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  upstream = globalThis.fetch;
  try {await assert.rejects(boundedFetch('http://127.0.0.1:'+server.address().port, {}, {timeoutMs:80}), e => e.status === 504);}
  finally {server.closeAllConnections(); await new Promise(resolve => server.close(resolve));}
  console.log('Passed IO deadlines, stalled headers/body/cancel, real TCP body stall, response consumption, size limits and concurrency recovery.');
})().catch(error => {console.error(error); process.exitCode = 1;});
