import { ApiError } from './client';

/**
 * True when the API couldn't be reached or failed on its side (network down, server error),
 * as opposed to rejecting a request it understood (4xx), which won't fix itself on retry.
 */
export function isConnectionError(err: unknown): boolean {
  return !(err instanceof ApiError) || err.status >= 500;
}

/** A plain-language message for a failed load. The technical detail goes to the console, not the page. */
export function describeError(err: Error, thing: string): string {
  if (!isConnectionError(err)) return `Couldn’t load ${thing}: ${err.message}`;
  return `Couldn’t load ${thing}.`;
}
