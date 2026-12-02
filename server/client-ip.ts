/** Longer than any IPv6 address; anything longer is not one. */
const MAX_LENGTH = 45;

/**
 * Who is asking, for the rate limits only: never stored, never logged.
 *
 * Requests come through Cloudflare, then the shared Caddy, which trusts no
 * proxy and so sets X-Forwarded-For to the Cloudflare server that relayed the
 * request: one address shared by many visitors, while one visitor spreads
 * over many. Cloudflare names the visitor in CF-Connecting-IP, so that comes
 * first; X-Forwarded-For is for requests that skip Cloudflare (local runs).
 * Without either, everyone shares one key, which only ever limits too much.
 */
export const clientIp = (header: (name: string) => string | undefined) => {
  const address =
    header("cf-connecting-ip")?.trim() ||
    header("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";

  return address.slice(0, MAX_LENGTH);
};
