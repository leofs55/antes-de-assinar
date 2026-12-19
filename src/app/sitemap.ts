import type { MetadataRoute } from "next";
import { db } from "@/db";
import { bairro, imovel } from "@/db/schema";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = env.BETTER_AUTH_URL;
  const [imoveis, bairros] = await Promise.all([
    db.select({ slug: imovel.slug }).from(imovel),
    db.select({ uf: bairro.uf, cidade: bairro.cidadeSlug, slug: bairro.slug }).from(bairro),
  ]);
  return [
    { url: base }, { url: `${base}/imoveis` },
    ...imoveis.map((i) => ({ url: `${base}/imoveis/${i.slug}` })),
    ...bairros.map((b) => ({ url: `${base}/bairros/${b.uf.toLowerCase()}/${b.cidade}/${b.slug}` })),
  ];
}
