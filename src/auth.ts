import { createAuthClient } from "@neondatabase/neon-js/auth";
import { BetterAuthReactAdapter } from "@neondatabase/neon-js/auth/react";

// Same origin: the browser calls /api/auth on the app's own domain and Netlify (netlify.toml)
// or Vite (vite.config.ts) forwards it to Neon Auth. The session cookie is then first-party,
// which iOS Safari and installed PWAs need to keep it.
export const authClient = createAuthClient(`${window.location.origin}/api/auth`, {
  adapter: BetterAuthReactAdapter({
    fetchOptions: {
      credentials: 'include',
    },
  }),
});
