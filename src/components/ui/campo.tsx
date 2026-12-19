import type { ReactNode } from "react";

export const classeControle =
  "min-h-11 w-full rounded-lg border border-borda bg-cartao px-3 text-texto focus-visible:outline-2 focus-visible:outline-primaria";

/** Rótulo e erro ficam junto do controle. O controle deve ter o mesmo `id`. */
export function Campo({ id, rotulo, erro, dica, children }: { id: string; rotulo: string; erro?: string; dica?: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-semibold">{rotulo}</label>
      {children}
      {dica && <p className="text-sm text-texto-suave">{dica}</p>}
      {erro && <p role="alert" className="text-sm font-semibold text-primaria">{erro}</p>}
    </div>
  );
}
