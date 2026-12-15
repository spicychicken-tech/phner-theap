"use client";

import { createContext, useContext } from "react";
import type { Locale } from "@/i18n/config";
import type { AuthUser } from "@/lib/auth";

export interface HostSessionContextValue {
  user: AuthUser;
  locale: Locale;
  setUser: (user: AuthUser) => void;
  refreshUser: () => Promise<void>;
}

const HostSessionContext = createContext<HostSessionContextValue | null>(null);

export function HostSessionProvider({
  value,
  children,
}: {
  value: HostSessionContextValue;
  children: React.ReactNode;
}) {
  return (
    <HostSessionContext.Provider value={value}>
      {children}
    </HostSessionContext.Provider>
  );
}

export function useHostSession(): HostSessionContextValue {
  const ctx = useContext(HostSessionContext);
  if (!ctx) {
    throw new Error("useHostSession must be used inside HostLayout");
  }
  return ctx;
}
