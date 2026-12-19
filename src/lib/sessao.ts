import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { auth } from "./auth";

export async function obterSessao() {
  return auth.api.getSession({ headers: await headers() });
}

/** Devolve o usuário ou manda para /entrar. Recusa quem está bloqueado. */
export async function exigirUsuario() {
  const sessao = await obterSessao();
  if (!sessao || sessao.user.bloqueado) redirect("/entrar");
  return sessao.user;
}

/** Só admin. Para os demais, a página não existe. */
export async function exigirAdmin() {
  const usuario = await exigirUsuario();
  if (usuario.papel !== "admin") notFound();
  return usuario;
}
