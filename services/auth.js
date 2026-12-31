// Login and logout. Only Google sign-in for now; Supabase handles passwords/tokens for us.
const Auth = {
  // Sends the player to Google, then back to this same page.
  signInWithGoogle: () => Backend.client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } }),
  signOut: () => Backend.client.auth.signOut(),
  // Calls cb(user or null) now and whenever the login state changes.
  // The setTimeout avoids a known deadlock when calling Supabase inside this callback.
  onChange: cb => Backend.client.auth.onAuthStateChange((_event, session) => setTimeout(() => cb(session ? session.user : null), 0))
};
