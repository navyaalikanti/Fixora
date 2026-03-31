import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabaseBucket = import.meta.env.VITE_SUPABASE_BUCKET;

const missingSupabaseConfig = [
    ['VITE_SUPABASE_URL', supabaseUrl],
    ['VITE_SUPABASE_ANON_KEY', supabaseAnonKey],
    ['VITE_SUPABASE_BUCKET', supabaseBucket],
]
    .filter(([, value]) => !value)
    .map(([key]) => key);

if (missingSupabaseConfig.length > 0) {
    console.warn(`Missing Supabase config: ${missingSupabaseConfig.join(', ')}`);
}

const supabase =
    missingSupabaseConfig.length === 0
        ? createClient(supabaseUrl, supabaseAnonKey)
        : null;

export { supabase, supabaseBucket, missingSupabaseConfig };
