/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Get stored Supabase credentials or env
const getStoredConfig = () => {
  try {
    const storedUrl = localStorage.getItem('supabase_url');
    const storedKey = localStorage.getItem('supabase_anon_key');
    if (storedUrl && storedKey) {
      return { url: storedUrl, key: storedKey };
    }
  } catch (e) {
    // ignore
  }
  return {
    url: (import.meta as any).env.VITE_SUPABASE_URL || '',
    key: (import.meta as any).env.VITE_SUPABASE_ANON_KEY || '',
  };
};

const config = getStoredConfig();

let supabaseInstance: SupabaseClient | null = null;

if (config.url && config.key) {
  try {
    supabaseInstance = createClient(config.url, config.key);
  } catch (e) {
    console.error('Failed to initialize Supabase client:', e);
  }
}

export const supabase = supabaseInstance;

export function setSupabaseCredentials(url: string, key: string) {
  localStorage.setItem('supabase_url', url);
  localStorage.setItem('supabase_anon_key', key);
  window.location.reload();
}

export function getSupabaseConfigStatus() {
  const cfg = getStoredConfig();
  return {
    isConfigured: Boolean(cfg.url && cfg.key),
    url: cfg.url,
  };
}
