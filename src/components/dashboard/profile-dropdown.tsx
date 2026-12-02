import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useColorScheme } from "@/lib/useColorScheme";
import { GlassButton } from "@/components/liquid-glass";
import {
  GlassMenu,
  GlassMenuContent,
  GlassMenuItem,
  GlassMenuTrigger,
} from "@/components/liquid-glass/glass-menu";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  GlassDialog,
  GlassDialogContent,
  GlassDialogTitle,
  GlassDialogFooter,
} from "@/components/liquid-glass/glass-dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { User, Bookmark, SunMoon } from "lucide-react";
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
  const [selectedTheme, setSelectedTheme] = useState(colorScheme);

  function handleSaveTheme() {
    setColorScheme(selectedTheme);
    setThemeOpen(false);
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
              setSelectedTheme(colorScheme);
              setThemeOpen(true);
            }}
          >
            <SunMoon />
            Tema
          </GlassMenuItem>
        </GlassMenuContent>
      </GlassMenu>

      <GlassDialog open={themeOpen} onOpenChange={setThemeOpen}>
        <GlassDialogContent>
          <GlassDialogTitle>Tema</GlassDialogTitle>
          <RadioGroup
            value={selectedTheme}
            onValueChange={(v) => setSelectedTheme(v as "light" | "dark")}
            className="grid grid-cols-2 gap-4"
          >
            {(
              [
                { value: "dark", label: "Tema Oscuro", img: darkThemeImg },
                { value: "light", label: "Tema Claro", img: lightThemeImg },
              ] as const
            ).map((opt) => (
              <label
                key={opt.value}
                className="flex flex-col items-center rounded-lg py-2 cursor-pointer"
              >
                <img src={opt.img} alt={opt.label} className="w-full " />
                <RadioGroupItem value={opt.value} />
                <span className="text-sm font-medium mt-4">{opt.label}</span>
              </label>
            ))}
          </RadioGroup>
          <GlassDialogFooter>
            <GlassButton onClick={handleSaveTheme} size="lg">Guardar</GlassButton>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    </>
  );
}
