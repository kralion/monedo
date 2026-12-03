import { GlassButton } from "@/components/liquid-glass";
import { Money } from "@/components/money";

export default function Yape() {
  return (
    <div className="flex flex-col py-3 gap-6">
      <div className="flex flex-col gap-2">
        <p className="text-base text-foreground select-text dark:text-white">
          Número de Teléfono
        </p>
        <GlassButton
          material="tinted"
          disabled
          size="lg"
          className="bg-purple-600 font-bold text-white"
        >
          <span>914 019 629</span>
        </GlassButton>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-base text-foreground select-text dark:text-white">
          Monto de yapeo
        </p>
        <GlassButton size="lg" disabled className="font-bold">
          <Money value={15} />
        </GlassButton>
      </div>
      <p className="text-sm text-foreground select-text dark:text-white">
        El último paso es mandarnos una captura al WhatsApp del yapeo a este
        número
        <span className="text-primary"> 914 019 929</span>
      </p>
    </div>
  );
}
