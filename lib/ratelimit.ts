// Rate Limiting System for Localhost & Hosting (Cloudflare / Edge / Node.js)
// Rules: 30 requests / minute, 3 warnings before Permanent Ban.

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetTime: number; // timestamp in ms
  warningCount: number;
  isBanned: boolean;
  message?: string;
}

interface ClientRecord {
  timestamps: number[];
  warningCount: number;
  isBanned: boolean;
  lastViolation?: number;
}

const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute window
const MAX_REQUESTS_PER_WINDOW = 30; // 30 requests per minute
const MAX_WARNINGS_BEFORE_BAN = 3; // 3 warnings allowed, 4th violation is permanent ban

// In-memory global store for active runtime
const globalClients = new Map<string, ClientRecord>();

// Clean up stale entries every 5 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    globalClients.forEach((record, key) => {
      if (record.isBanned) return;
      record.timestamps = record.timestamps.filter((t: number) => now - t < RATE_LIMIT_WINDOW_MS);
      if (record.timestamps.length === 0 && (!record.lastViolation || now - record.lastViolation > 3600000)) {
        globalClients.delete(key);
      }
    });
  }, 5 * 60 * 1000);
}

export function getClientIdentifier(req: Request): string {
  const headers = req.headers;
  const cfIp = headers.get('cf-connecting-ip');
  const xRealIp = headers.get('x-real-ip');
  const xForwardedFor = headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const userAgent = headers.get('user-agent') || 'unknown';

  // Fallback to localhost identifier if running locally
  const ip = cfIp || xRealIp || xForwardedFor || '127.0.0.1';
  return `${ip}::${userAgent.slice(0, 50)}`;
}

export function checkRateLimit(identifier: string): RateLimitResult {
  const now = Date.now();
  let record = globalClients.get(identifier);

  if (!record) {
    record = {
      timestamps: [],
      warningCount: 0,
      isBanned: false,
    };
    globalClients.set(identifier, record);
  }

  // If already banned permanently
  if (record.isBanned) {
    return {
      allowed: false,
      limit: MAX_REQUESTS_PER_WINDOW,
      remaining: 0,
      resetTime: now + RATE_LIMIT_WINDOW_MS,
      warningCount: MAX_WARNINGS_BEFORE_BAN + 1,
      isBanned: true,
      message: 'Akses Anda telah di-BAN PERMANEN karena melanggar batas Rate Limit lebih dari 3 kali.',
    };
  }

  // Filter timestamps within sliding window
  record.timestamps = record.timestamps.filter(t => now - t < RATE_LIMIT_WINDOW_MS);

  // Check if limit exceeded
  if (record.timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    // Only increment warning if last violation was not in the same 5 seconds to avoid multi-strike from 1 burst
    if (!record.lastViolation || now - record.lastViolation > 5000) {
      record.warningCount += 1;
      record.lastViolation = now;

      if (record.warningCount > MAX_WARNINGS_BEFORE_BAN) {
        record.isBanned = true;
      }
    }

    const resetTime = (record.timestamps[0] || now) + RATE_LIMIT_WINDOW_MS;

    return {
      allowed: false,
      limit: MAX_REQUESTS_PER_WINDOW,
      remaining: 0,
      resetTime,
      warningCount: record.warningCount,
      isBanned: record.isBanned,
      message: record.isBanned
        ? 'Akses Anda telah di-BAN PERMANEN karena melanggar batas Rate Limit lebih dari 3 kali.'
        : `Rate limit terlampaui (Maksimal 30 request/menit). Anda mendapatkan Peringatan ${record.warningCount} dari 3.`,
    };
  }

  // Record this request
  record.timestamps.push(now);

  const remaining = Math.max(0, MAX_REQUESTS_PER_WINDOW - record.timestamps.length);
  const resetTime = (record.timestamps[0] || now) + RATE_LIMIT_WINDOW_MS;

  return {
    allowed: true,
    limit: MAX_REQUESTS_PER_WINDOW,
    remaining,
    resetTime,
    warningCount: record.warningCount,
    isBanned: false,
  };
}
