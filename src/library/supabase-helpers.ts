/**
 * Helper utilities for working with Supabase in a type-safe way
 */

/**
 * Removes undefined values from an object
 * This helps with Supabase's strict typing for Insert/Update operations
 */
export function removeUndefined<T extends Record<string, any>>(obj: T): any {
  const result: any = {}

  for (const key in obj) {
    if (obj[key] !== undefined) {
      result[key] = obj[key]
    }
  }

  return result
}

/**
 * Type-safe wrapper for Supabase insert operations
 * Removes undefined values to satisfy Supabase's type requirements
 */
export function prepareInsert<T extends Record<string, any>>(data: T): any {
  return removeUndefined(data)
}

/**
 * Type-safe wrapper for Supabase update operations
 * Removes undefined values to satisfy Supabase's type requirements
 */
export function prepareUpdate<T extends Record<string, any>>(data: T): any {
  return removeUndefined(data)
}
