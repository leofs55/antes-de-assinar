import type { ComponentProps } from "react";

export function Card({ className = "", ...p }: ComponentProps<"div">) {
  return <div className={`rounded-xl border border-borda bg-cartao p-4 ${className}`} {...p} />;
}
