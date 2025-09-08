import { nanoid } from 'nanoid'
import dayjs from 'dayjs'
import type { ClickEvent, CreateShortLinkInput, ShortLink } from '../types'
import { logger } from './logger'

const STORAGE_KEY = 'short_links_v1'

function readAll(): ShortLink[] {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return []
  try {
    return JSON.parse(raw) as ShortLink[]
  } catch {
    return []
  }
}

function writeAll(items: ShortLink[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

function isExpired(link: ShortLink): boolean {
  return dayjs().isAfter(dayjs(link.expiresAt))
}

function isValidShortcode(code: string): boolean {
  return /^[a-zA-Z0-9-_]{3,30}$/.test(code)
}

function generateUniqueShortcode(existing: Set<string>): string {
  let code = ''
  do {
    code = nanoid(7)
  } while (existing.has(code))
  return code
}

export type Store = {
  getAll: () => ShortLink[]
  getActive: () => ShortLink[]
  getByCode: (code: string) => ShortLink | undefined
  createMany: (
    inputs: CreateShortLinkInput[]
  ) => { created: ShortLink[]; errors: Array<{ index: number; message: string }> }
  recordClick: (
    code: string,
    event: Omit<ClickEvent, 'timestamp'>
  ) => { ok: boolean; reason?: string }
  purgeExpired: () => void
}

export const store: Store = {
  getAll() {
    return readAll()
  },
  getActive() {
    return readAll().filter((l) => !isExpired(l))
  },
  getByCode(code) {
    return readAll().find((l) => l.shortcode === code)
  },
  createMany(inputs) {
    const now = dayjs()
    const all = readAll()
    const existingCodes = new Set(all.map((l) => l.shortcode))
    const created: ShortLink[] = []
    const errors: Array<{ index: number; message: string }> = []

    inputs.forEach((input, index) => {
      const url = input.url?.trim()
      if (!url) {
        errors.push({ index, message: 'URL is required' })
        return
      }
      try {
        // validate URL
        const parsed = new URL(url)
        if (!['http:', 'https:'].includes(parsed.protocol)) {
          errors.push({ index, message: 'URL must be http or https' })
          return
        }
      } catch {
        errors.push({ index, message: 'Invalid URL format' })
        return
      }

      let code = input.shortcode?.trim()
      if (code) {
        if (!isValidShortcode(code)) {
          errors.push({ index, message: 'Shortcode must be 3-30 chars: a-z, A-Z, 0-9, -, _' })
          return
        }
        if (existingCodes.has(code)) {
          errors.push({ index, message: 'Shortcode already in use' })
          return
        }
      } else {
        code = generateUniqueShortcode(existingCodes)
      }

      const minutes = Number.isInteger(input.validityMinutes)
        ? Math.max(1, input.validityMinutes as number)
        : 30

      const createdAt = now.toISOString()
      const expiresAt = now.add(minutes, 'minute').toISOString()
      const link: ShortLink = {
        id: nanoid(12),
        shortcode: code,
        originalUrl: url,
        createdAt,
        expiresAt,
        clicks: [],
      }
      existingCodes.add(code)
      created.push(link)
      all.push(link)
    })

    if (created.length > 0) {
      writeAll(all)
      logger.info('links:created', { count: created.length })
    }

    return { created, errors }
  },
  recordClick(code, event) {
    const all = readAll()
    const link = all.find((l) => l.shortcode === code)
    if (!link) return { ok: false, reason: 'Not found' }
    if (isExpired(link)) return { ok: false, reason: 'Expired' }

    const click: ClickEvent = {
      timestamp: new Date().toISOString(),
      ...event,
    }
    link.clicks.push(click)
    writeAll(all)
    logger.info('link:click', { code })
    return { ok: true }
  },
  purgeExpired() {
    const kept = readAll().filter((l) => !isExpired(l))
    writeAll(kept)
  },
}

export function getAppBaseUrl(): string {
  return window.location.origin
}

