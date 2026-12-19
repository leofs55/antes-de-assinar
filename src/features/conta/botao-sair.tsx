"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function BotaoSair() {
  const router = useRouter();
  return (
    <button
      type="button"
      className="inline-flex min-h-11 items-center px-2 hover:underline"
      onClick={async () => {
        await authClient.signOut();
        router.push("/");
        router.refresh();
      }}
    >
      Sair
    </button>
  );
}
