// Creates the Supabase client once. If settings are missing, the game still works
// as a guest game and `Backend.enabled` is false (login and stats are hidden).
const Backend = (() => {
  const enabled = !!(AppConfig.SUPABASE_URL && AppConfig.SUPABASE_ANON_KEY && window.supabase);
  const client = enabled ? window.supabase.createClient(AppConfig.SUPABASE_URL, AppConfig.SUPABASE_ANON_KEY) : null;
  return { enabled, client };
})();
