/**
 * Shared adapter types
 *
 * These types define the unified interface for database and auth operations
 * across different backend implementations (Convex, Supabase, etc.)
 */

/**
 * Generic query result type
 * For Solid: wraps createQuery results
 * For Supabase: wraps Solid Query results
 */
export type QueryResult<T> = {
  data: T | undefined
  isLoading: boolean
  error: Error | null
}

/**
 * Generic mutation function type
 */
export type MutationFunction<TArgs = any, TResult = any> = (args: TArgs) => Promise<TResult>

/**
 * Task filters for querying
 */
export interface TaskFilters {
  status?: 'todo' | 'in_progress' | 'blocked' | 'completed'
  priority?: 'low' | 'medium' | 'high' | 'urgent'
  tags?: string[]
}

/**
 * Task creation input
 */
export interface CreateTaskInput {
  title: string
  description?: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status?: 'todo' | 'in_progress' | 'blocked' | 'completed'
  dueDate?: number
  tags?: string[]
}

/**
 * Task update input
 */
export interface UpdateTaskInput {
  title?: string
  description?: string
  priority?: 'low' | 'medium' | 'high' | 'urgent'
  status?: 'todo' | 'in_progress' | 'blocked' | 'completed'
  dueDate?: number
  tags?: string[]
}

/**
 * Task stats
 */
export interface TaskStats {
  total: number
  completed: number
  pending: number
  byPriority: {
    low: number
    medium: number
    high: number
  }
  byStatus: {
    todo: number
    in_progress: number
    blocked: number
    completed: number
  }
}

/**
 * Generic user type
 */
export interface User {
  _id: string
  email: string
  [key: string]: any
}

/**
 * Generic session type
 */
export interface Session {
  [key: string]: any
}
