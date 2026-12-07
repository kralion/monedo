import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useNeonUser } from "@/hooks/useNeonUser";
import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { toast } from "@/components/liquid-glass/glass-toast";
import { GlassButton } from "@/components/liquid-glass";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, LogOut } from "@keyline-icons/react";
import { authClient } from "@/auth";
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
  GlassDialogTrigger,
} from "@/components/liquid-glass/glass-dialog";
import { ProfileImageUpload } from "@/components/profile/components/ProfileImageUpload";
import { PurgeMonthDialog } from "@/features/data-purge";

export const Route = createFileRoute("/_authenticated/profile")({
  component: ProfilePage,
});

interface ProfileForm {
  firstName: string;
  lastName: string;
}

function ProfilePage() {
  const { user, isPending } = useNeonUser();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [showPurgeMonthDialog, setShowPurgeMonthDialog] = useState(false);

  const { register, handleSubmit, reset } = useForm<ProfileForm>({
    defaultValues: {
      firstName: "",
      lastName: "",
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        firstName: user.firstName ?? "",
        lastName: user.lastName ?? "",
      });
    }
  }, [user?.id, user?.firstName, user?.lastName, reset]);

  async function onSubmit(data: ProfileForm) {
    setSaving(true);
    try {
      const name = [data.firstName, data.lastName].filter(Boolean).join(" ");
      const { error } = await authClient.updateUser({ name });
      if (error) {
        toast.error(error.message ?? "Error al guardar");
        return;
      }
      await authClient.getSession();
      toast.success("Perfil actualizado");
    } catch {
      toast.error("Error al guardar el perfil");
    } finally {
      setSaving(false);
    }
  }

  async function handleSignOut() {
    await authClient.signOut();
    navigate({ to: "/sign-in" });
  }

  if (isPending) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="max-w-xl mx-auto p-4 pb-28">
      <GlassButton
        asChild
        size="lg"
        aria-label="Volver"
        className="w-12 !px-0 mb-4"
      >
        <Link to="/">
          <ArrowLeft />
        </Link>
      </GlassButton>
      <h1 className="mb-6 text-2xl font-bold">Perfil</h1>

      <div className="flex flex-col items-center gap-6 mb-8">
        <ProfileImageUpload image={user.image} userId={user.id} />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="firstName">Nombre</Label>
          <Input id="firstName" {...register("firstName")} />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="lastName">Apellido</Label>
          <Input id="lastName" {...register("lastName")} />
        </div>

        <div className="flex flex-col gap-2">
          <Label>Correo electrónico</Label>
          <Input value={user.email} disabled />
        </div>

        <GlassButton type="submit" disabled={saving} size="lg">
          {saving ? "Guardando..." : "Guardar"}
        </GlassButton>
      </form>

      <div className="mt-12">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Datos
        </h2>
        <div className="flex flex-col gap-2">
          <GlassButton
            material="tinted"
            onClick={() => setShowPurgeMonthDialog(true)}
            className="bg-destructive text-white w-full"
            size="lg"
          >
            Purgar meses anteriores
          </GlassButton>
        </div>
        <PurgeMonthDialog
          open={showPurgeMonthDialog}
          onOpenChange={setShowPurgeMonthDialog}
        />
      </div>

      <div className="mt-12">
        <GlassDialog alert>
          <GlassDialogTrigger material="tinted" size="lg" className="bg-destructive text-white w-full">
            <LogOut className="w-4 h-4 mr-2" />
            Cerrar sesión
          </GlassDialogTrigger>
          <GlassDialogContent>
            <GlassDialogTitle>¿Cerrar sesión?</GlassDialogTitle>
            <GlassDialogDescription>
              ¿Estás seguro de que quieres cerrar sesión?
            </GlassDialogDescription>
            <GlassDialogFooter>
              <GlassDialogClose variant="destructive">Cancelar</GlassDialogClose>
              <GlassDialogClose variant="destructive" onClick={handleSignOut}>
                Cerrar sesión
              </GlassDialogClose>
            </GlassDialogFooter>
          </GlassDialogContent>
        </GlassDialog>
      </div>
    </div>
  );
}
