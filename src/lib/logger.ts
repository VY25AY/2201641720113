import { nanoid } from 'nanoid'
import type { LogRecord } from '../types'

const LOG_STORAGE_KEY = 'app_logs_v1'

function readLogs(): LogRecord[] {
  const raw = localStorage.getItem(LOG_STORAGE_KEY)
  if (!raw) return []
  try {
    return JSON.parse(raw) as LogRecord[]
  } catch {
    return []
  }
}

function writeLogs(logs: LogRecord[]): void {
  localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(logs))
}

export type Logger = {
  info: (message: string, context?: Record<string, unknown>) => void
  warn: (message: string, context?: Record<string, unknown>) => void
  error: (message: string, context?: Record<string, unknown>) => void
  getAll: () => LogRecord[]
  clear: () => void
}

export const logger: Logger = {
  info(message, context) {
    const record: LogRecord = {
      id: nanoid(12),
      timestamp: new Date().toISOString(),
      level: 'info',
      message,
      context,
    }
    const logs = readLogs()
    logs.push(record)
    writeLogs(logs)
  },
  warn(message, context) {
    const record: LogRecord = {
      id: nanoid(12),
      timestamp: new Date().toISOString(),
      level: 'warn',
      message,
      context,
    }
    const logs = readLogs()
    logs.push(record)
    writeLogs(logs)
  },
  error(message, context) {
    const record: LogRecord = {
      id: nanoid(12),
      timestamp: new Date().toISOString(),
      level: 'error',
      message,
      context,
    }
    const logs = readLogs()
    logs.push(record)
    writeLogs(logs)
  },
  getAll() {
    return readLogs()
  },
  clear() {
    writeLogs([])
  },
}

export function withLogging<TArgs extends unknown[], TResult>(
  name: string,
  fn: (...args: TArgs) => TResult
): (...args: TArgs) => TResult {
  return (...args: TArgs) => {
    try {
      const result = fn(...args)
      logger.info(`call:${name}:success`, { args })
      return result
    } catch (error) {
      logger.error(`call:${name}:error`, { args, error: String(error) })
      throw error
    }
  }
}

