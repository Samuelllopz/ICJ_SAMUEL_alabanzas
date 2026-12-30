import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://eltyghipdqiwutsukxgu.supabase.co';

const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_l1Nyloh0sk0EtrQ0qr2eFA_RhOtmiDB';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const MULTIMEDIA_HOME_URL =
  import.meta.env.VITE_MULTIMEDIA_URL || 'https://icjministerio-multimedia.vercel.app';

/**
 * Devuelve la URL exacta del sitio ICJ Multimedia:
 * si el usuario llegó desde otro dominio (ej. Vercel o localhost), regresa a ese origen;
 * de lo contrario usa MULTIMEDIA_HOME_URL.
 */
export function getMultimediaReturnUrl(): string {
  if (typeof document !== 'undefined' && document.referrer) {
    try {
      const refOrigin = new URL(document.referrer).origin;
      if (refOrigin && refOrigin !== window.location.origin) {
        return refOrigin;
      }
    } catch {
      // ignorar referrer inválido
    }
  }
  return MULTIMEDIA_HOME_URL;
}
