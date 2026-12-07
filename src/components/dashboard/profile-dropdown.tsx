import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useColorScheme } from "@/lib/useColorScheme";
import { Checkbox } from "@/components/liquid-glass/controls/Checkbox";
import {
  GlassMenu,
  GlassMenuContent,
  GlassMenuItem,
  GlassMenuSeparator,
  GlassMenuTrigger,
} from "@/components/liquid-glass/glass-menu";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogTitle,
  GlassDialogFooter,
} from "@/components/liquid-glass/glass-dialog";
import { authClient } from "@/auth";
import { User, Bookmark, SunMoon, LogOut } from "@keyline-icons/react";
import darkThemeImg from "@/assets/images/dark.png";
import lightThemeImg from "@/assets/images/light.png";

type ProfileDropdownProps = {
  user:
    | {
        firstName?: string | null;
        lastName?: string | null;
        image?: string | null;
      }
    | null
    | undefined;
};

export function ProfileDropdown({ user }: ProfileDropdownProps) {
  const navigate = useNavigate();
  const { colorScheme, setColorScheme } = useColorScheme();
  const [themeOpen, setThemeOpen] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [themeReset, setThemeReset] = useState(0);

  async function handleSignOut() {
    await authClient.signOut();
    navigate({ to: "/sign-in" });
  }

  return (
    <>
      <GlassMenu>
        <GlassMenuTrigger
          aria-label="Abrir menú de perfil"
          className="w-12 px-0"
        >
          <Avatar className="size-9">
            <AvatarImage
              src={user?.image ?? undefined}
              alt={user?.firstName ?? ""}
            />
            <AvatarFallback>
              {(user?.firstName?.[0] ?? "") + (user?.lastName?.[0] ?? "")}
            </AvatarFallback>
          </Avatar>
        </GlassMenuTrigger>
        <GlassMenuContent align="end">
          <GlassMenuItem onSelect={() => navigate({ to: "/profile" })}>
            <User />
            Perfil
          </GlassMenuItem>
          <GlassMenuItem onSelect={() => navigate({ to: "/categories" })}>
            <Bookmark />
            Categorías
          </GlassMenuItem>
          <GlassMenuItem
            onSelect={() => {
              setThemeOpen(true);
            }}
          >
            <SunMoon />
            Tema
          </GlassMenuItem>
          <GlassMenuSeparator />
          <GlassMenuItem
            destructive
            onSelect={() => setSignOutOpen(true)}
          >
            <LogOut />
            Cerrar sesión
          </GlassMenuItem>
        </GlassMenuContent>
      </GlassMenu>

      <GlassDialog open={themeOpen} onOpenChange={setThemeOpen}>
        <GlassDialogContent>
          <GlassDialogTitle>Tema</GlassDialogTitle>
          <div className="grid grid-cols-2 gap-4">
            {(
              [
                { value: "dark", label: "Tema Oscuro", img: darkThemeImg },
                { value: "light", label: "Tema Claro", img: lightThemeImg },
              ] as const
            ).map((opt) => (
              <div
                key={opt.value}
                className="flex flex-col items-center rounded-lg py-2"
              >
                <img src={opt.img} alt={opt.label} className="w-full" />
                <div className="mt-4">
                  <Checkbox
                    key={`${opt.value}-${themeReset}`}
                    checked={colorScheme === opt.value}
                    onChange={(checked) => {
                      if (checked) {
                        setColorScheme(opt.value);
                        setThemeOpen(false);
                      }
                      setThemeReset((n) => n + 1);
                    }}
                    label={opt.label}
                  />
                </div>
              </div>
            ))}
          </div>
        </GlassDialogContent>
      </GlassDialog>

      <GlassDialog alert open={signOutOpen} onOpenChange={setSignOutOpen}>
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
    </>
  );
}
