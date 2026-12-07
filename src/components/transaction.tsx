import { Link } from "@tanstack/react-router";
import { ChevronRight } from "@keyline-icons/react";
import { expensesIdentifiers } from "@/constants/ExpensesIdentifiers";
import { formatDate } from "@/helpers/dateFormatter";
import { useIsMobile } from "@/hooks/useIsMobile";
import { IExpense } from "@/interfaces";
import { Money } from "@/components/money";
export function Transaction({ expense }: { expense: IExpense }) {
  const isMobile = useIsMobile();
  const assetIndentificador =
    expensesIdentifiers.find(
      (icon) =>
        icon.label.toLowerCase() === expense.categories?.label?.toLowerCase(),
    )?.iconHref ||
    "https://img.icons8.com/?size=160&id=MjAYkOMsbYOO&format=png";

  return (
    <Link
      to="/transaction/$id"
      params={{ id: String(expense.id) }}
      search={{ type: "expense" }}
      className="flex flex-1 py-2 flex-row gap-2  items-center  rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
    >
      <img
        src={assetIndentificador}
        alt=""
        className="size-8 bg-zinc-200 dark:bg-zinc-800 rounded-full p-1 object-contain"
      />
      <div className="flex flex-row justify-between items-center flex-1">
        <div className="flex flex-col">
          <h3 className="md:text-lg dark:text-white">
            {expense.description.length > (isMobile ? 15 : 30)
              ? `${expense.description.slice(0, isMobile ? 15 : 30)}...`
              : expense.description}
          </h3>
          <p className="text-xs text-muted-foreground">
            {formatDate(expense?.date as Date)}
          </p>
        </div>
        <div className="flex flex-row items-center gap-4">
          <p className="md:text-xl font-semibold text-red-500 dark:text-red-400">
            <Money value={expense.amount} />
          </p>
          <ChevronRight className="w-5 h-5 text-gray-500" />
        </div>
      </div>
    </Link>
  );
}
