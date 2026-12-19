import type { MetadataRoute } from "next";
import { env } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  return {
    // Listas com filtros ficam fora do índice; as páginas de imóvel e bairro entram pelo sitemap.
    rules: { userAgent: "*", allow: "/", disallow: ["/imoveis?", "/api/", "/moderacao", "/minha-conta", "/comparar"] },
    sitemap: `${env.BETTER_AUTH_URL}/sitemap.xml`,
  };
}
