# Diagnóstico: login de Neon Auth no redirige en PWA instalada

Síntoma: con credenciales correctas, el login no entra. Se queda en la pantalla de login. En el navegador funciona; instalada como PWA en iPhone (y en otros dispositivos, según el reporte) no. Las apps que no usan Neon Auth no fallan.

Causa probable: la app y Neon Auth están en dominios distintos. La cookie de sesión (`__Secure-neon-auth.session_token`) la emite el dominio de Neon, por lo que es una cookie de terceros. iOS Safari y las PWAs instaladas la bloquean o no la conservan. El login responde bien, pero al recargar la app no hay sesión y el guard de rutas manda de vuelta a `/sign-in`.

Solución que funcionó: que las peticiones de auth salgan del mismo origen que la app, y que el proxy las reenvíe a Neon Auth. Así la cookie es de primera parte.

---

## Prompt de diagnóstico

Copia lo que sigue en el chat del proyecto que falla.

> Eres un ingeniero senior revisando un proyecto con autenticación de Neon Auth (Managed Better Auth) en una SPA o app web. El síntoma es: con credenciales correctas, el login no redirige y vuelve a la pantalla de login, sobre todo al usar la app instalada como PWA en iOS. En el navegador funciona.
>
> No cambies código todavía. Revisa los siguientes puntos, cita archivo y línea de cada hallazgo, y al final dame un veredicto por punto (OK / FALLA / NO APLICA).
>
> 1. Cliente de auth. Busca `createAuthClient` y `VITE_NEON_AUTH_URL` (o equivalentes). ¿La URL base de auth es un dominio distinto al de la app (por ejemplo `ep-xxx.neonauth.<region>.aws.neon.tech`)? Si es así, las peticiones son cross-site y la cookie de sesión es de terceros.
> 2. Proxy del mismo origen. ¿Existe una regla que reenvíe `/api/auth/*` (o la ruta que use el cliente) al host de Neon Auth? Busca en `netlify.toml`, `vercel.json`, `next.config.*`, `vite.config.*` y `server` o `proxy`. Si no existe, es la causa principal.
> 3. Handler de Next.js. Si el proyecto usa Next.js con `@neon/auth`, debe montar `auth.handler()` en `/api/auth` (ver `createNeonAuth`) en lugar de un rewrite manual. Revisa que exista la ruta y que el cliente apunte a ella.
> 4. Dominios de confianza. Pregunta o revisa que el dominio de producción esté en Neon Console → Auth → Configuration → Domains. Si falta, Neon responde `INVALID_ORIGIN` o no redirige. Localhost ya está permitido.
> 5. Flujo de login. Revisa la página de sign-in. ¿El botón y el `onSubmit` del formulario llaman ambos a `signIn`? Eso hace dos peticiones. ¿Tras el éxito se redirige con `navigate` o con `window.location`? Anota qué hace cada uno.
> 6. Guard de rutas. Busca `useSession` en el layout protegido. Si no hay sesión, redirige a sign-in. Anota si hay un intento de leer la sesión justo después del login.
> 7. Cabeceras de la cookie. Si puedes, revisa en la respuesta de `sign-in/email` el `Set-Cookie`: `SameSite=None; Secure`, dominio de Neon. Eso confirma la causa.
> 8. Entorno. ¿Hay algo específico de PWA en el proyecto (manifest, service worker, `display: standalone`) que cambie el manejo de cookies o redirecciones?
>
> Veredicto final: qué puntos son la causa, en qué orden deben corregirse, y si el proyecto necesita los cambios de la sección "Solución" de abajo.

---

## Solución

Si los puntos 1 y 2 fallan, aplica estos cambios:

1. Cliente de auth, para que apunte al mismo origen:

   ```ts
   export const authClient = createAuthClient(`${window.location.origin}/api/auth`, {
     adapter: BetterAuthReactAdapter({ fetchOptions: { credentials: "include" } }),
   });
   ```

2. Proxy en producción. En Netlify, `netlify.toml`, antes del catch-all de SPA:

   ```toml
   [[redirects]]
     from = "/api/auth/*"
     to = "https://<host-de-neon-auth>/neondb/auth/:splat"
     status = 200
     force = true
   ```

   En Vercel, la misma regla va como `rewrites` en `vercel.json`. En Next.js, usa el handler de `@neon/auth` (punto 3), no un rewrite.

3. Proxy en desarrollo. En Vite, `server.proxy` con `/api/auth`, `target` tomado de `loadEnv(...)`, `changeOrigin: true` y `rewrite` que quite el prefijo `/api/auth`.

4. Dominio de producción en Neon Console → Auth → Configuration → Domains.

5. Login: un solo disparador (el botón o el `onSubmit`, no los dos), y tras el éxito `navigate({ to: "/", replace: true })`.

Después prueba en el iPhone: inicia sesión en Safari, instala la PWA, ábrela, cierra y vuelve a abrirla. La sesión debe seguir activa.

---

## Cómo ver errores en el móvil sin consola

Si hace falta diagnosticar, añade temporalmente un toast en los puntos de decisión (error de `signIn`, resultado de `getSession()`, redirección). Muestra el mensaje y el entorno (`display-mode: standalone` o `navigator.standalone`). Quítalos cuando termine el diagnóstico.
