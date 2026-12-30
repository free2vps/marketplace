import { createClient } from '@supabase/supabase-js';
import { observeRecoveryEvent } from './recoveryState';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Berlangganan segera setelah client dibuat agar event tidak terlewat sebelum React mount.
if (typeof window !== 'undefined') {
  supabase.auth.onAuthStateChange((event, session) => observeRecoveryEvent(event, session));
}
