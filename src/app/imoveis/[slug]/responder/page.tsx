import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { imovel, responsavelImovel } from "@/db/schema";
import { FormResposta, PedirResponsabilidade } from "@/features/respostas/formulario";
import { exigirUsuario } from "@/lib/sessao";

export const metadata = { title: "Responder como responsável", robots: { index: false } };

export default async function Page({ params }: PageProps<"/imoveis/[slug]/responder">) {
  const u = await exigirUsuario();
  const [im] = await db.select({ id: imovel.id, nome: imovel.nome }).from(imovel).where(eq(imovel.slug, (await params).slug));
  if (!im) notFound();
  const [resp] = await db.select({ s: responsavelImovel.situacao }).from(responsavelImovel)
    .where(and(eq(responsavelImovel.imovelId, im.id), eq(responsavelImovel.usuarioId, u.id)));

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Responder por {im.nome}</h1>
      {!resp || resp.s === "recusado" ? <PedirResponsabilidade imovelId={im.id} />
        : resp.s === "pendente" ? <p>Seu pedido está em análise.</p>
        : <FormResposta imovelId={im.id} />}
    </div>
  );
}
