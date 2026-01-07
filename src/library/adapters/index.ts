/**
 * Adapter layer exports (Supabase - Solid)
 *
 * This provides a unified interface for database and auth operations
 * Components should import from this module instead of directly from Supabase
 */

export * from './types'
export * from './db'
export * from './auth'

// Re-export for convenience
export { dbQuery, dbMutation } from './db'
export { authQuery, auth } from './auth'
