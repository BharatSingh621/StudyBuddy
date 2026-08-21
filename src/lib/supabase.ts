import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Supabase project credentials provided by user
export const SUPABASE_PROJECT_ID = 'vmptmpeubtlxroemhjcw';
export const DEFAULT_SUPABASE_URL = 'https://vmptmpeubtlxroemhjcw.supabase.co';
export const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_SsEe3M4cGldq6lr4aIF8nQ_qSwF6rDD';

// Read optional client-side Supabase environment variables or use configured defaults
const env = (import.meta as any).env || {};
export const supabaseUrl = env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL;
export const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY;

let supabaseInstance: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (supabaseUrl && supabaseAnonKey && !supabaseInstance) {
    try {
      supabaseInstance = createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
        },
        realtime: {
          params: {
            eventsPerSecond: 10,
          },
        },
      });
    } catch (err) {
      console.warn('Failed to initialize Supabase client:', err);
    }
  }
  return supabaseInstance;
}

export const supabase = getSupabase();
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

