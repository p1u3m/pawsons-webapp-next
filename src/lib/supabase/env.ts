/**
 * Public Supabase settings. Both values are safe to expose: access is enforced
 * by RLS. They are undefined on a fresh clone without .env.local.
 */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const hasSupabase = Boolean(supabaseUrl && supabaseKey);
