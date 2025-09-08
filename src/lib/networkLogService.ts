import axios from 'axios'

const LOG_API = 'http://20.244.56.144/evaluation-service/logs'

export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'fatal'
export type LogPackage = 'api' | 'component' | 'hook' | 'page' | 'state' | 'style' | 'auth' | 'config' | 'middleware' | 'utils'

export async function sendLog(
  level: LogLevel,
  pkg: LogPackage,
  message: string,
  token: string
) {
  try {
    await axios.post(
      LOG_API,
      { stack: 'frontend', level, package: pkg, message },
      { headers: { Authorization: `Bearer ${token}` } }
    )
  } catch (err) {
    // Intentionally avoid console logs per requirements.
    // Swallow errors to avoid breaking UX if logging fails.
  }
}

export function createLogger(tokenProvider: () => string | undefined) {
  return {
    debug: (pkg: LogPackage, message: string) => {
      const token = tokenProvider()
      if (token) void sendLog('debug', pkg, message, token)
    },
    info: (pkg: LogPackage, message: string) => {
      const token = tokenProvider()
      if (token) void sendLog('info', pkg, message, token)
    },
    warn: (pkg: LogPackage, message: string) => {
      const token = tokenProvider()
      if (token) void sendLog('warn', pkg, message, token)
    },
    error: (pkg: LogPackage, message: string) => {
      const token = tokenProvider()
      if (token) void sendLog('error', pkg, message, token)
    },
    fatal: (pkg: LogPackage, message: string) => {
      const token = tokenProvider()
      if (token) void sendLog('fatal', pkg, message, token)
    },
  }
}


