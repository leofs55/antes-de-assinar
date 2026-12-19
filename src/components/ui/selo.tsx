const tipos = {
  verificado: ["✔ Morador verificado", "bg-suave text-primaria"],
  sem_verificacao: ["Sem verificação", "bg-aviso-fundo text-aviso"],
  resolvido: ["✔ Problema resolvido", "bg-suave text-primaria"],
} as const;

export function Selo({ tipo }: { tipo: keyof typeof tipos }) {
  const [texto, cor] = tipos[tipo];
  return <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${cor}`}>{texto}</span>;
}
