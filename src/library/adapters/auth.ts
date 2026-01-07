/**
 * Auth adapter for Supabase (Solid)
 *
 * Provides a unified API for authentication operations
 * This implementation wraps Supabase Auth with a consistent interface
 */

import { supabase } from '../supabase-client'
import { useAuth as useAuthContext } from '../../context/AuthContext'
import { createQuery } from '@tanstack/solid-query'

/**
 * Auth query adapter
 * Wraps auth queries with a consistent interface
 */
export const authQuery = {
  /**
   * Get current user - uses Solid Context
   * For consistency with Convex adapter, wraps the hook
   */
  getCurrentUser: () => {
    // Return a query-like object for consistency
    const { user, loading } = useAuthContext()
    return createQuery(() => ({
      queryKey: ['auth', 'currentUser'],
      queryFn: async () => user(),
      initialData: user(),
    }))
  },

  /**
   * Check if user has password
   * Note: Supabase doesn't expose this directly, so we'll return true for email/password users
   */
  hasPassword: () =>
    createQuery(() => ({
      queryKey: ['auth', 'hasPassword'],
      queryFn: async () => {
        const { data: { user } } = await supabase.auth.getUser()
        // Check if user signed up with email/password (has email but no OAuth provider)
        return user?.email && !user.app_metadata.provider
      },
    })),
}

/**
 * Auth operations adapter
 * Wraps Supabase Auth methods
 */
export const auth = {
  /**
   * Sign in with email and password
   */
  signIn: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) throw error
    return data
  },

  /**
   * Sign up with email and password
   */
  signUp: async (email: string, password: string, name?: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
        },
      },
    })
    if (error) throw error
    return data
  },

  /**
   * Sign out
   */
  signOut: async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  },

  /**
   * Send password reset email
   */
  sendPasswordReset: async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    if (error) throw error
  },

  /**
   * Reset password with token
   */
  resetPassword: async (newPassword: string) => {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    })
    if (error) throw error
  },

  /**
   * Update password
   */
  updatePassword: async (currentPassword: string, newPassword: string) => {
    // Supabase doesn't verify current password, so we'll re-authenticate first
    const { data: { user } } = await supabase.auth.getUser()
    if (!user?.email) throw new Error('No user email found')

    // Verify current password by attempting sign in
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: currentPassword,
    })
    if (signInError) throw new Error('Current password is incorrect')

    // Update to new password
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    })
    if (error) throw error
  },

  /**
   * Sign in with OAuth provider
   */
  signInWithProvider: async (provider: 'github' | 'google') => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: window.location.origin,
      },
    })
    if (error) throw error
  },

  /**
   * Enable two-factor authentication
   * Note: Supabase doesn't have built-in 2FA in the same way as Better-Auth
   */
  enable2FA: async () => {
    throw new Error('2FA not implemented for Supabase variant')
  },

  /**
   * Verify 2FA code
   */
  verify2FA: async (code: string) => {
    throw new Error('2FA not implemented for Supabase variant')
  },

  /**
   * Send magic link
   */
  sendMagicLink: async (email: string) => {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: window.location.origin,
      },
    })
    if (error) throw error
  },

  /**
   * Get current session
   */
  getSession: async () => {
    const { data: { session }, error } = await supabase.auth.getSession()
    if (error) throw error
    return session
  },

  /**
   * Use auth hook - returns reactive auth state
   */
  useSession: () => {
    return useAuthContext()
  },
}

/**
 * Re-export for backwards compatibility
 */
export { useAuth } from '../../context/AuthContext'
