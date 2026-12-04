/** Server-side IO budgets include headers AND body; no unbounded connection queue. */
export class IoLimitError extends Error {
  constructor(public readonly status: number, message: string) { super(message); }
}

const active = new Map<string, number>();
let background = 0;

export async function readLimitedJson(request: Request, maxBytes = 16_384, timeoutMs = 5000) {
  const reader = request.body?.getReader();
  if (!reader) throw new IoLimitError(400, "Missing body");
  const length = Number(request.headers.get("content-length"));
  let timer: ReturnType<typeof setTimeout> | undefined;
  const read = async () => {
    const chunks: Uint8Array[] = [];
    let size = 0;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) throw new IoLimitError(413, "Body too large");
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    return JSON.parse(new TextDecoder().decode(bytes));
  };
  try {
    if (length > maxBytes) throw new IoLimitError(413, "Body too large");
    return await Promise.race([read(), new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new IoLimitError(408, "Body deadline exceeded")), timeoutMs);
    })]);
  } finally {
    clearTimeout(timer);
    // Cancellation itself can hang with a stalled peer. Never await it.
    void reader.cancel().catch(() => undefined);
  }
}

type Budget = { timeoutMs?: number; maxBytes?: number; background?: boolean };
/** Return a detached, fully consumed response so even ignored error/204 bodies release sockets. */
export async function boundedFetch(input: string | URL, init: RequestInit = {}, budget: Budget = {}): Promise<Response> {
  const origin = new URL(input).origin;
  if ((active.get(origin) ?? 0) >= 8 || (budget.background && background >= 2)) {
    throw new IoLimitError(503, "Upstream busy");
  }
  active.set(origin, (active.get(origin) ?? 0) + 1);
  if (budget.background) background++;
  const controller = new AbortController();
  let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const signal = init.signal ? AbortSignal.any([init.signal, controller.signal]) : controller.signal;
  let onAbort: (() => void) | undefined;
  const operation = async () => {
    signal.throwIfAborted();
    const response = await fetch(input, { ...init, signal });
    if (signal.aborted) { void response.body?.cancel().catch(() => undefined); throw new IoLimitError(504, "Upstream deadline exceeded"); }
    reader = response.body?.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    if (reader) for (;;) {
      const {value, done} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > (budget.maxBytes ?? 2_097_152)) throw new IoLimitError(502, "Upstream body too large");
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    const headers = new Headers(response.headers);
    // fetch has already decoded compressed bodies.
    headers.delete("content-encoding");
    headers.delete("content-length");
    return new Response([101, 204, 205, 304].includes(response.status) ? null : bytes, {
      status: response.status, statusText: response.statusText, headers,
    });
  };
  try {
    // The caller's earlier deadline must win even if a fetch adapter ignores abort.
    const cancelled = new Promise<never>((_, reject) => {
      onAbort = () => reject(new IoLimitError(504, "Upstream cancelled or deadline exceeded"));
      if (signal.aborted) onAbort();
      else signal.addEventListener("abort", onAbort, { once: true });
    });
    return await Promise.race([cancelled, operation(), new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        controller.abort();
        reject(new IoLimitError(504, "Upstream deadline exceeded"));
      }, budget.timeoutMs ?? 5000);
    })]);
  } finally {
    clearTimeout(timer);
    if (onAbort) signal.removeEventListener("abort", onAbort);
    controller.abort();
    void reader?.cancel().catch(() => undefined);
    const count = (active.get(origin) ?? 1) - 1;
    if (count) active.set(origin, count); else active.delete(origin);
    if (budget.background) background--;
  }
}
