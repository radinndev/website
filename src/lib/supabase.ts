import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface AppUser {
  id: string;
  user_id: string;
  username: string;
  role: string;
  product: string;
  expires_at: string;
  hwid?: string;
  created_at: string;
  updated_at: string;
}
