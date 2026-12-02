import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { authClient } from "@/auth";
import { GlassActionButton, GlassButton } from "@/components/liquid-glass";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/liquid-glass/glass-toast";
import authBg from "@/assets/auth-bg.jpg";
import logo from "@/assets/logo.png";

export const Route = createFileRoute("/sign-in")({
  component: SignInPage,
});

function SignInPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function signIn() {
    try {
      const { error } = await authClient.signIn.email({
        email,
        password,
      });

      console.log("SignIn result:", { error });

      if (error) {
        toast.error(error.message ?? "Credenciales inválidas");
        throw error;
      }

      // Redirect explícito tras login exitoso
      window.location.href = "/";
    } catch (err) {
      console.error("Login exception:", err);
      toast.error("Error al iniciar sesión");
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    signIn();
  }

  async function handleGoogleSignIn() {
    await authClient.signIn.social({
      provider: "google",
      callbackURL: "/",
    });
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-4 relative bg-cover bg-center"
      style={{ backgroundImage: `url(${authBg})` }}
    >
      <div className="absolute inset-0 bg-white/60 dark:bg-zinc-900/60 backdrop-blur-sm" aria-hidden />
      <div className="w-full max-w-md relative bg-card rounded-xl border p-6 sm:p-8 shadow-lg animate-in fade-in zoom-in-95 duration-400">
        <div className="flex flex-col items-center mb-8 [perspective:600px]">
          <img
            src={logo}
            alt="Monedo"
            className="size-20 [animation:flip-y_700ms_ease-in-out_400ms_both] [transform-style:preserve-3d] [backface-visibility:hidden]"
          />
          <h1 className="text-2xl font-bold text-center">Monedo</h1>
          <p className="text-center text-muted-foreground">
            Gestiona tu dinero desde tu bolsillo.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Correo</Label>
            <Input
              id="email"
              type="email"
              placeholder="correo@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <GlassActionButton
            type="submit"
            size="lg"
            material="tinted"
            className="bg-neutral-900 text-white"
            pendingLabel="Iniciando..."
            successLabel="¡Listo!"
            onAction={signIn}
          >
            Iniciar Sesión
          </GlassActionButton>
        </form>
        <div className="relative my-3">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">
              O
            </span>
          </div>
        </div>
        <GlassButton
          size="lg"
          className="w-full flex gap-2 items-center"
          onClick={handleGoogleSignIn}
        >
          <img
            src="https://img.icons8.com/?size=96&id=17949&format=png"
            className="size-4 bg-gray-100 p-1 rounded"
          />
          Continuar con Google
        </GlassButton>
        <p className="text-center text-sm text-muted-foreground mt-6">
          ¿No tienes cuenta?{" "}
          <Link to="/sign-up" className="text-primary hover:underline">
            Regístrate
          </Link>
        </p>
      </div>
    </div>
  );
}
