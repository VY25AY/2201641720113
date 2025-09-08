import { useCallback } from 'react'
import { createLogger } from '../lib/networkLogService'

// Token retrieval: for this project, assume pre-authorized.
// If you have an auth flow, replace this with real token storage.
function getToken(): string | undefined {
  return localStorage.getItem('auth_token') || undefined
}

export function useLogger() {
  const logger = createLogger(getToken)

  // Wrap to memoize call sites
  return {
    debug: useCallback((pkg, msg) => logger.debug(pkg, msg), []),
    info: useCallback((pkg, msg) => logger.info(pkg, msg), []),
    warn: useCallback((pkg, msg) => logger.warn(pkg, msg), []),
    error: useCallback((pkg, msg) => logger.error(pkg, msg), []),
    fatal: useCallback((pkg, msg) => logger.fatal(pkg, msg), []),
  }
}


