import Link from "next/link";
import type { ComponentProps } from "react";

const base =
  "inline-flex min-h-11 items-center justify-center rounded-lg px-4 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primaria disabled:opacity-60";
const variantes = {
  primario: "bg-primaria text-sobre-primaria",
  secundario: "border border-borda bg-cartao text-texto",
};
type Variante = { variante?: keyof typeof variantes };

export function Botao({ variante = "primario", className = "", ...p }: ComponentProps<"button"> & Variante) {
  return <button className={`${base} ${variantes[variante]} ${className}`} {...p} />;
}

export function BotaoLink({ variante = "primario", className = "", ...p }: ComponentProps<typeof Link> & Variante) {
  return <Link className={`${base} ${variantes[variante]} ${className}`} {...p} />;
}
