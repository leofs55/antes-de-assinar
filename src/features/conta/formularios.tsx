"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { Botao } from "@/components/ui/botao";
import { Campo, classeControle } from "@/components/ui/campo";
import { authClient } from "@/lib/auth-client";

type Resultado = { error: { message?: string; status?: number } | null };

function Formulario({
  titulo, enviar, children, rodape,
}: {
  titulo: string;
  enviar: (d: FormData) => Promise<{ erro?: string; aviso?: string; ir?: string }>;
  children: ReactNode;
  rodape?: ReactNode;
}) {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function aoEnviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro("");
    setEnviando(true);
    const r = await enviar(new FormData(e.currentTarget));
    setEnviando(false);
    if (r.erro) return setErro(r.erro);
    if (r.aviso) return setAviso(r.aviso);
    router.push(r.ir ?? "/");
    router.refresh();
  }

  return (
    <form onSubmit={aoEnviar} className="mx-auto max-w-md space-y-4" noValidate>
      <h1 className="text-2xl font-bold">{titulo}</h1>
      {aviso ? (
        <p role="status" className="rounded-lg bg-suave p-3">{aviso}</p>
      ) : (
        <>
          {children}
          {erro && <p role="alert" className="font-semibold text-primaria">{erro}</p>}
          <Botao type="submit" disabled={enviando} className="w-full">{enviando ? "Enviando..." : titulo}</Botao>
        </>
      )}
      {rodape && <p className="text-sm">{rodape}</p>}
    </form>
  );
}

const txt = (d: FormData, k: string) => String(d.get(k) ?? "");
const msg = (r: Resultado, padrao: string) =>
  r.error ? { erro: r.error.status === 403 ? "Confirme seu e-mail antes de entrar." : r.error.message || padrao } : null;

const Email = () => (
  <Campo id="email" rotulo="E-mail"><input id="email" name="email" type="email" autoComplete="email" required className={classeControle} /></Campo>
);
const Senha = ({ id = "senha", rotulo = "Senha", novo = false }) => (
  <Campo id={id} rotulo={rotulo} dica={novo ? "Mínimo de 10 caracteres." : undefined}>
    <input id={id} name={id} type="password" autoComplete={novo ? "new-password" : "current-password"} required minLength={novo ? 10 : undefined} className={classeControle} />
  </Campo>
);

export function FormEntrar() {
  return (
    <Formulario
      titulo="Entrar"
      enviar={async (d) =>
        msg(await authClient.signIn.email({ email: txt(d, "email"), password: txt(d, "senha") }), "E-mail ou senha incorretos.") ?? {}}
      rodape={<><Link href="/cadastro" className="underline">Criar conta</Link> · <Link href="/esqueci-senha" className="underline">Esqueci a senha</Link></>}
    >
      <Email />
      <Senha />
    </Formulario>
  );
}

export function FormCadastro() {
  return (
    <Formulario
      titulo="Criar conta"
      enviar={async (d) =>
        msg(await authClient.signUp.email({ name: txt(d, "nome"), email: txt(d, "email"), password: txt(d, "senha") }), "Não foi possível criar a conta.") ??
        { aviso: "Enviamos um link de confirmação para o seu e-mail. Abra-o para ativar a conta." }}
      rodape={<>Já tem conta? <Link href="/entrar" className="underline">Entrar</Link></>}
    >
      <Campo id="nome" rotulo="Nome" dica="Nunca aparece no site."><input id="nome" name="nome" autoComplete="name" required className={classeControle} /></Campo>
      <Email />
      <Senha novo />
    </Formulario>
  );
}

export function FormEsqueciSenha() {
  return (
    <Formulario
      titulo="Recuperar senha"
      enviar={async (d) => {
        await authClient.requestPasswordReset({ email: txt(d, "email"), redirectTo: "/redefinir-senha" });
        return { aviso: "Se o e-mail existir, enviamos um link para redefinir a senha." };
      }}
    >
      <Email />
    </Formulario>
  );
}

export function FormRedefinirSenha({ token }: { token: string }) {
  return (
    <Formulario
      titulo="Nova senha"
      enviar={async (d) =>
        msg(await authClient.resetPassword({ newPassword: txt(d, "senha"), token }), "Link inválido ou expirado.") ?? { ir: "/entrar" }}
    >
      <Senha novo />
    </Formulario>
  );
}
