import { FormularioAvaliacao } from "@/features/avaliacoes/formulario";
import { exigirUsuario } from "@/lib/sessao";

export const metadata = { title: "Avaliar um imóvel" };

export default async function Page() {
  await exigirUsuario();
  return <FormularioAvaliacao />;
}
