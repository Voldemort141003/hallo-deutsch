"use client";

import { useEffect } from "react";
import { useSession } from "@/lib/auth-client";
import { setActiveUserSession } from "@/services/progressService";

export default function AuthSessionSync() {
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending) return;
    setActiveUserSession(session?.user?.id ?? null);
  }, [isPending, session?.user?.id]);

  return null;
}
