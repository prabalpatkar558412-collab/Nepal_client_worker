// Keep direct references so Next.js embeds public values during the build.
export function supabaseConfig() {
  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || '',
    key: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
      || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || '',
  };
}
export function configured() {
  const { url, key } = supabaseConfig();
  return Boolean(url && key);
}
