export type ShortLink = {
  id: string;
  shortcode: string;
  originalUrl: string;
  createdAt: string; // ISO
  expiresAt: string; // ISO
  clicks: Array<ClickEvent>;
};

export type ClickEvent = {
  timestamp: string; // ISO
  source: string; // e.g., "app", "external"
  location?: string; // optional geo or hint
  userAgent?: string;
  referrer?: string;
};

export type CreateShortLinkInput = {
  url: string;
  shortcode?: string;
  validityMinutes?: number; // default 30
};

export type LogRecord = {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error';
  message: string;
  context?: Record<string, unknown>;
};

