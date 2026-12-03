import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useNeonUser } from "@/hooks/useNeonUser";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "@/components/liquid-glass/glass-toast";
import { GlassButton, GlassLens } from "@/components/liquid-glass";
import { Money } from "@/components/money";
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
  GlassDialogTrigger,
} from "@/components/liquid-glass/glass-dialog";
import { GlassSelect } from "@/components/liquid-glass/glass-select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { DatePicker } from "@/components/ui/date-picker";
import { ICategory, IExpense } from "@/interfaces";
import { useIncomeStore } from "@/stores/income";
import { useExpenseStore } from "@/stores/expense";
import { useCategoryStore } from "@/stores/category";
import { useDebtStore } from "@/stores/debt";
import Confetti from "react-confetti";

export const Route = createFileRoute("/_authenticated/add-transaction")({
  component: AddTransactionPage,
  validateSearch: (search: Record<string, unknown>) => ({
    id: (search.id as string) || undefined,
  }),
});

const transactionTypes = [
  { value: "gasto", label: "Gasto" },
  { value: "ingreso", label: "Ingreso" },
] as const;

function AddTransactionPage() {
  const { addExpense, loading, expense, updateExpense, getExpenseById, deleteExpense } =
    useExpenseStore();
  const {
    addIncome,
    loading: incomeLoading,
  } = useIncomeStore();
  const { id } = Route.useSearch();
  const { categories, getCategories } = useCategoryStore();
  const [category, setCategory] = useState<ICategory | undefined>();
  const [transactionType, setTransactionType] = useState<"gasto" | "ingreso">(
    "gasto",
  );
  const { user } = useNeonUser();
  const navigate = useNavigate();

  const { control, handleSubmit, reset, setValue } = useForm<IExpense>({
    defaultValues: { date: new Date() },
  });
  const [incomeDescription, setIncomeDescription] = useState("");
  const [incomeAmount, setIncomeAmount] = useState("");
  const [incomeDate, setIncomeDate] = useState<Date>(new Date());
  const [incomeDebtId, setIncomeDebtId] = useState<number | null>(null);
  const { debts, getDebts } = useDebtStore();
  const [showConfetti, setShowConfetti] = useState(false);
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const updateSize = () =>
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  useEffect(() => {
    if (id && expense) {
      setValue("description", expense.description);
      setValue("amount", expense.amount);
      setValue("id_category", expense.id_category);
      setValue("date", new Date(expense.date));
      setCategory(categories.find((c) => c.id === expense.id_category));
    }
  }, [id, expense]);

  useEffect(() => {
    if (user?.id) {
      getCategories(user.id);
      getDebts(user.id);
    }
  }, [user?.id]);

  useEffect(() => {
    if (id) getExpenseById(Number(id));
  }, [id]);

  async function onSubmit(data: IExpense) {
    if (!category?.id) {
      toast.error("Debes seleccionar una categoría");
      return;
    }

    if (id) {
      await updateExpense({
        ...data,
        id_category: category.id,
        user_id: user?.id as string,
        id: Number(id),
      });
    } else {
      await addExpense({
        ...data,
        currency: data.currency ?? "Soles",
        user_id: user?.id as string,
        id_category: category.id,
      });
    }

    reset();
    navigate({ to: "/" });
  }

  async function handleDeleteExpense() {
    await deleteExpense(Number(id));
    navigate({ to: "/" });
  }

  async function onIncomeSubmit() {    if (!incomeDescription.trim() || !incomeAmount) return;

    await addIncome({
      description: incomeDescription.trim(),
      amount: Number(incomeAmount),
      user_id: user?.id as string,
      created_at: incomeDate,
      id_debt: incomeDebtId,
    });
    setShowConfetti(true);
    setTimeout(() => {
      setIncomeDescription("");
      setIncomeAmount("");
      setIncomeDate(new Date());
      setIncomeDebtId(null);
      navigate({ to: "/" });
    }, 2500);
  }

  return (
    <div className="flex flex-col gap-4 bg-white dark:bg-zinc-900 max-w-xl mx-auto p-4 pb-28">
      {showConfetti && (
        <Confetti
          width={windowSize.width}
          height={windowSize.height}
          recycle={false}
          numberOfPieces={400}
          gravity={0.25}
          style={{ position: "fixed", top: 0, left: 0, zIndex: 50, pointerEvents: "none" }}
        />
      )}
      <div className="flex justify-center">
        <div
          role="radiogroup"
          aria-label="Tipo de transacción"
          className="relative isolate inline-flex gap-1 rounded-2xl bg-neutral-900 p-1.5"
        >
          <GlassLens value={transactionType} />
          {transactionTypes.map((option) => {
            const selected = transactionType === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setTransactionType(option.value)}
                className={`relative h-11 cursor-pointer rounded-xl px-7 text-[15px] font-semibold ${
                  selected
                    ? "text-neutral-900 [[data-glass-traveling]_&]:text-white/60"
                    : "text-white/60"
                }`}
              >
                {selected && (
                  <span
                    data-glass-highlight
                    className="absolute inset-0 rounded-xl bg-white [[data-glass-moving]_&]:opacity-0"
                  />
                )}
                <span className="relative z-20">{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>
      {transactionType === "gasto" ? (
        <div className="flex flex-col gap-4 mt-6">
          <Controller
            control={control}
            name="amount"
            rules={{ required: true, min: 0.01 }}
            render={({ field: { onChange, value } }) => (
              <input
                type="text"
                autoFocus
                step="0.01"
                inputMode="decimal"
                className="h-36 text-5xl text-center font-bold dark:text-white bg-transparent border-none focus:outline-none w-full"
                placeholder="S/ 50.00"
                value={value ?? ""}
                onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
              />
            )}
          />
          <GlassSelect
            label="Categoría"
            placeholder="Seleccionar categoría"
            value={category?.id ? String(category.id) : null}
            onValueChange={(value) =>
              setCategory(categories.find((c) => String(c.id) === value))
            }
            options={categories.map((item) => ({
              value: String(item.id),
              label: (
                <div className="flex flex-row gap-3 items-center">
                  <div
                    className="h-5 w-5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span>{item.label}</span>
                </div>
              ),
            }))}
            className="!w-full"
          />
          <Controller
            control={control}
            name="description"
            render={({ field: { onChange, value } }) => (
              <Textarea
                placeholder="Nota de gasto..."
                value={value ?? ""}
                onChange={(e) => onChange(e.target.value)}
                className="min-h-[100px]"
              />
            )}
          />
          <Controller
            control={control}
            name="date"
            render={({ field: { onChange, value } }) => (
              <DatePicker
                date={value ? new Date(value) : undefined}
                onDateChange={onChange}
              />
            )}
          />
          <GlassButton
            material="tinted"
            className="rounded-full bg-primary text-primary-foreground"
            onClick={handleSubmit(onSubmit)}
            size="lg"
            disabled={loading}
          >
            {loading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current" />
            ) : (
              <span>{id ? "Guardar Cambios" : "Registrar"}</span>
            )}
          </GlassButton>
          <GlassButton
            material="tinted"
            size="lg"
            className="rounded-full bg-destructive text-white"
            onClick={() => {
              reset();
              navigate({ to: "/" });
            }}
          >
            Cancelar
          </GlassButton>
          {id && (
            <GlassDialog alert>
              <GlassDialogTrigger material="tinted" size="lg" className="rounded-full bg-destructive text-white w-full">
                Eliminar
              </GlassDialogTrigger>
              <GlassDialogContent>
                <GlassDialogTitle>¿Estás seguro?</GlassDialogTitle>
                <GlassDialogDescription>
                  Esta acción eliminará el gasto seleccionado y no se puede
                  deshacer
                </GlassDialogDescription>
                <GlassDialogFooter>
                  <GlassDialogClose variant="destructive">Cancelar</GlassDialogClose>
                  <GlassDialogClose variant="destructive" onClick={handleDeleteExpense}>
                    Eliminar
                  </GlassDialogClose>
                </GlassDialogFooter>
              </GlassDialogContent>
            </GlassDialog>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-6 mt-6">
          <input
            type="text"
            autoFocus
            step="0.01"
            inputMode="decimal"
            className="h-36 text-5xl text-center font-bold dark:text-white bg-transparent border-none focus:outline-none w-full"
            placeholder="S/ 50.00"
            value={incomeAmount}
            onChange={(e) => setIncomeAmount(e.target.value)}
          />
          <div className="flex flex-col gap-2">
            <Label>Descripción</Label>
            <Textarea
              placeholder="Ej: Salario mensual"
              value={incomeDescription}
              onChange={(e) => setIncomeDescription(e.target.value)}
              className="min-h-[100px]"
            />
          </div>
          <GlassSelect
            label="Vincular a deuda (opcional)"
            placeholder="Ninguna"
            value={incomeDebtId ? String(incomeDebtId) : "none"}
            onValueChange={(value) =>
              setIncomeDebtId(
                value === "none" || value === null ? null : Number(value),
              )
            }
            options={[
              { value: "none", label: "Ninguna" },
              ...debts
                .filter((d) => d.status !== "paid")
                .map((debt) => ({
                  value: String(debt.id),
                  label: (
                    <>
                      {debt.name} — <Money value={debt.amount} />
                    </>
                  ),
                })),
            ]}
            className="!w-full"
          />
          <div className="flex flex-col gap-2">
            <Label>Fecha</Label>
            <DatePicker date={incomeDate} onDateChange={(d) => setIncomeDate(d ?? new Date())} />
          </div>
          <GlassButton
            material="tinted"
            className="rounded-full bg-primary text-primary-foreground"
            onClick={onIncomeSubmit}
            size="lg"
            disabled={incomeLoading}
          >
            {incomeLoading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current" />
            ) : (
              <span>Registrar</span>
            )}
          </GlassButton>
          <GlassButton
            material="tinted"
            size="lg"
            className="rounded-full bg-destructive text-white"
            onClick={() => navigate({ to: "/" })}
          >
            Cancelar
          </GlassButton>
        </div>
      )}
    </div>
  );
}
