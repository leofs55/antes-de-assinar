export const formatarNota = (n: number | null) => (n === null ? "—" : n.toFixed(1).replace(".", ","));

export function Nota({ valor, provisoria = false }: { valor: number | null; provisoria?: boolean }) {
  if (valor === null) return <span className="font-semibold">Sem nota</span>;
  return (
    <span className="font-bold">
      <span aria-hidden>★ </span>
      {formatarNota(valor)}
      <span className="text-sm font-normal text-texto-suave"> de 5{provisoria && " (média provisória)"}</span>
    </span>
  );
}

export function BarraCriterio({ rotulo, valor }: { rotulo: string; valor: number | null }) {
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span>{rotulo}</span>
        <span className="font-semibold">{formatarNota(valor)}</span>
      </div>
      <div className="h-2 rounded-full bg-suave" role="meter" aria-label={rotulo} aria-valuemin={1} aria-valuemax={5} aria-valuenow={valor ?? undefined}>
        <div className="h-2 rounded-full bg-primaria" style={{ width: `${((valor ?? 0) / 5) * 100}%` }} />
      </div>
    </div>
  );
}
