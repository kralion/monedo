import { createFileRoute, Link } from "@tanstack/react-router";
import { useNeonUser } from "@/hooks/useNeonUser";
import { useEffect, useState } from "react";
import { useCategoryStore } from "@/stores/category";
import { ICategory } from "@/interfaces";
import { seedDefaultCategories } from "@/api/categories";
import { Plus, Pencil, ArrowLeft } from "lucide-react";
import { GlassButton } from "@/components/liquid-glass";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const PRESET_COLORS = [
  "#41D29B",
  "#10B981",
  "#3B82F6",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
  "#EC4899",
  "#14B8A6",
  "#6366F1",
  "#0EA5E9",
  "#06B6D4",
  "#22C55E",
  "#84CC16",
  "#EAB308",
  "#F97316",
  "#F43F5E",
];

export const Route = createFileRoute("/_authenticated/categories")({
  component: CategoriesPage,
});

function CategoriesPage() {
  const { user } = useNeonUser();
  const {
    categories,
    getCategories,
    addCategory,
    updateCategory,
    deleteCategory,
    loading,
  } = useCategoryStore();
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState("");
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const [editOpen, setEditOpen] = useState(false);
  const [editLabel, setEditLabel] = useState("");
  const [editColor, setEditColor] = useState(PRESET_COLORS[0]);
  const [editCategory, setEditCategory] = useState<ICategory | null>(null);

  useEffect(() => {
    if (user?.id) {
      getCategories(user.id).then(() => {
        if (useCategoryStore.getState().categories.length === 0) {
          seedDefaultCategories(user.id).then(() => {
            getCategories(user.id);
          });
        }
      });
    }
  }, [user?.id]);

  async function handleSubmit() {
    if (!label.trim()) return;

    await addCategory({
      label: label.trim(),
      color,
      user_id: user?.id as string,
    } as ICategory);

    setLabel("");
    setColor(PRESET_COLORS[0]);
    setOpen(false);
  }

  function handleEditOpen(cat: ICategory) {
    setEditCategory(cat);
    setEditLabel(cat.label);
    setEditColor(cat.color);
    setEditOpen(true);
  }

  async function handleEditSubmit() {
    if (!editCategory || !editLabel.trim()) return;

    await updateCategory({
      ...editCategory,
      label: editLabel.trim(),
      color: editColor,
    });

    setEditOpen(false);
    setEditCategory(null);
  }

  return (
    <div className="max-w-xl mx-auto p-4 pb-28">
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver
      </Link>
      <div className="flex flex-row items-center justify-between mb-8">
        <h1 className="text-3xl md:text-5xl font-bold">Categorías</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <GlassButton size="sm" className="size-8 !px-0" aria-label="Agregar categoría">
              <Plus />
            </GlassButton>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nueva categoría</DialogTitle>
              <DialogDescription>
                Crea una categoría para clasificar tus gastos.
              </DialogDescription>
            </DialogHeader>
            <Input
              placeholder="Nombre de la categoría"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
            <div className="grid grid-cols-8 gap-2">
              {PRESET_COLORS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`w-full aspect-square rounded-full ${
                    color === preset ? "ring-2 ring-ring ring-offset-2" : ""
                  }`}
                  style={{ backgroundColor: preset }}
                  onClick={() => setColor(preset)}
                />
              ))}
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <GlassButton material="tinted" className="bg-destructive text-white" size="lg">
                  Cancelar
                </GlassButton>
              </DialogClose>
              <GlassButton onClick={handleSubmit} disabled={loading} size="lg">
                {loading ? "Guardando..." : "Guardar"}
              </GlassButton>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <div className="flex flex-col gap-2">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="flex flex-row items-center gap-2 p-3 rounded-lg bg-zinc-100 dark:bg-zinc-800"
          >
            <div
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: cat.color }}
            />
            <span className="flex-1">{cat.label}</span>
            <GlassButton
              size="sm"
              material="tinted"
              onClick={() => handleEditOpen(cat)}
              className="size-8 !px-0 bg-primary text-primary-foreground"
              aria-label={`Editar ${cat.label}`}
            >
              <Pencil className="h-4 w-4" />
            </GlassButton>
          </div>
        ))}
      </div>
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar categoría</DialogTitle>
            <DialogDescription>
              Modifica el nombre o color de la categoría.
            </DialogDescription>
          </DialogHeader>
          <Input
            placeholder="Nombre de la categoría"
            value={editLabel}
            onChange={(e) => setEditLabel(e.target.value)}
          />
          <div className="grid grid-cols-8 gap-2">
            {PRESET_COLORS.map((preset) => (
              <button
                key={preset}
                type="button"
                className={`w-full aspect-square rounded-full ${
                  editColor === preset ? "ring-2 ring-ring ring-offset-2" : ""
                }`}
                style={{ backgroundColor: preset }}
                onClick={() => setEditColor(preset)}
              />
            ))}
          </div>
          <DialogFooter>
            <GlassButton
              material="tinted"
              onClick={() => {
                if (editCategory) deleteCategory(editCategory.id);
                setEditOpen(false);
                setEditCategory(null);
              }}
              disabled={loading}
              className="bg-destructive text-white"
              size="lg"
            >
              Eliminar
            </GlassButton>
            <DialogClose asChild>
              <GlassButton material="tinted" className="bg-destructive text-white" size="lg">
                Cancelar
              </GlassButton>
            </DialogClose>
            <GlassButton onClick={handleEditSubmit} disabled={loading} size="lg">
              {loading ? "Guardando..." : "Guardar"}
            </GlassButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
