// The one place that talks HTTP. Hooks call apiGet(); components never call fetch directly.

type ParamValue = string | number | boolean | null | undefined | (string | number)[];
export type Params = Record<string, ParamValue>;

/** An error response from the API, with FastAPI's `detail` message pulled out. */
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * Builds a query string the way the backend expects:
 * arrays become repeated keys (?country=China&country=India),
 * and empty values are left out entirely (so "no filter" means "not sent").
 */
export function toQueryString(params: Params): string {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    if (Array.isArray(value)) {
      value.forEach((v) => qs.append(key, String(v)));
    } else {
      qs.append(key, String(value));
    }
  }
  const s = qs.toString();
  return s ? `?${s}` : '';
}

/** GET an API path. `signal` lets React Query cancel requests that are no longer needed. */
export async function apiGet<T>(path: string, params: Params = {}, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`/api${path}${toQueryString(params)}`, { signal });

  if (!res.ok) {
    let message = `${res.status} ${res.statusText}`;
    try {
      const body = await res.json();
      // FastAPI sends either a string, or a list of validation errors.
      if (typeof body.detail === 'string') message = body.detail;
      else if (Array.isArray(body.detail)) message = body.detail.map((d: { msg: string }) => d.msg).join('; ');
    } catch {
      /* body wasn't JSON; keep the status text */
    }
    // Keep the technical detail for developers; the page shows a plain-language message.
    console.error(`GET /api${path} failed: ${message}`);
    throw new ApiError(res.status, message);
  }
  return res.json() as Promise<T>;
}
