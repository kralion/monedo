import { createFileRoute, Link } from "@tanstack/react-router";
import { useNeonUser } from "@/hooks/useNeonUser";
import { ArrowLeft } from "@keyline-icons/react";
import { GlassButton } from "@/components/liquid-glass";

export const Route = createFileRoute("/_authenticated/personal-info")({
  component: PersonalInfoPage,
});

function PersonalInfoPage() {
  const { user } = useNeonUser();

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
      <h1 className="mb-4 text-2xl font-bold">Mis Datos</h1>
      <div className="flex flex-col gap-2">
        <p className="text-muted-foreground">
          {user?.firstName} {user?.lastName}
        </p>
        <p className="text-muted-foreground">
          {user?.email}
        </p>
      </div>
    </div>
  );
}
