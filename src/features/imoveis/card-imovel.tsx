import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Nota } from "@/components/ui/nota";
import { Selo } from "@/components/ui/selo";
import type { ItemLista } from "./consultas";

export function CardImovel({ i }: { i: ItemLista }) {
  return (
    <Card>
      <h3 className="text-lg font-bold">
        <Link href={`/imoveis/${i.slug}`} className="hover:underline">{i.nome}</Link>
      </h3>
      <p className="text-sm text-texto-suave">{i.bairro}, {i.cidade}/{i.uf}{i.tipo === "rua" && " · avaliações desta rua"}</p>
      <p className="mt-2">
        {i.oficial !== null ? <Nota valor={i.oficial} /> : <Nota valor={i.provisoria} provisoria />}
      </p>
      <p className="mt-1 flex items-center gap-2 text-sm">
        {i.verificadas > 0 ? <Selo tipo="verificado" /> : <Selo tipo="sem_verificacao" />}
        {i.total} {i.total === 1 ? "avaliação" : "avaliações"}
      </p>
    </Card>
  );
}
