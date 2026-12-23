import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://eltyghipdqiwutsukxgu.supabase.co';

const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_l1Nyloh0sk0EtrQ0qr2eFA_RhOtmiDB';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const MULTIMEDIA_HOME_URL =
  import.meta.env.VITE_MULTIMEDIA_URL || 'https://icj-multimedia.vercel.app';
