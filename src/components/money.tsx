import NumberFlow from "@number-flow/react";

type MoneyProps = {
  value: number | string;
  /** Shows the PEN symbol (S/). Default `true`. */
  showCurrency?: boolean;
  className?: string;
};

export function Money({ value, showCurrency = true, className }: MoneyProps) {
  const amount = Number(value);
  const safeValue = Number.isFinite(amount) ? amount : 0;

  return (
    <NumberFlow
      value={safeValue}
      locales="es-PE"
      format={
        showCurrency
          ? {
              style: "currency",
              currency: "PEN",
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            }
          : {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            }
      }
      className={className}
    />
  );
}
