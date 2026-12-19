import { FormRedefinirSenha } from "@/features/conta/formularios";

export const metadata = { title: "Nova senha" };
export default async function Page({ searchParams }: PageProps<"/redefinir-senha">) {
  const { token } = await searchParams;
  return typeof token === "string" ? <FormRedefinirSenha token={token} /> : <p>Link inválido.</p>;
}
