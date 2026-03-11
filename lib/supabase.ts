import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

const isPlaceholder = !supabaseUrl || supabaseUrl.includes('placeholder');

if (typeof window !== 'undefined' && isPlaceholder) {
  console.warn('⚠️ SUPABASE CONFIG ERROR: NEXT_PUBLIC_SUPABASE_URL missing during build. Using placeholders.');
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder-url.supabase.co', 
  supabaseAnonKey || 'placeholder-key'
);
