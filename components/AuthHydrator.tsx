"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/lib/store/auth";

export default function AuthHydrator({
  initialUser,
  children,
}: {
  initialUser: any;
  children: React.ReactNode;
}) {
  const { setUser } = useAuthStore();

  useEffect(() => {
    setUser(initialUser ?? null);
  }, [initialUser, setUser]);

  return <>{children}</>;
}
