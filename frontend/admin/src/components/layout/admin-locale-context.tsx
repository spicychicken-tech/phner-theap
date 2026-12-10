"use client";

import React, { createContext, useContext, useState } from "react";

export type AdminLocale = "en" | "km";

interface AdminLocaleContextValue {
  locale: AdminLocale;
  setLocale: (locale: AdminLocale) => void;
}

const AdminLocaleContext = createContext<AdminLocaleContextValue>({
  locale: "en",
  setLocale: () => undefined,
});

export function AdminLocaleProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [locale, setLocale] = useState<AdminLocale>("en");

  return (
    <AdminLocaleContext.Provider value={{ locale, setLocale }}>
      {children}
    </AdminLocaleContext.Provider>
  );
}

export function useAdminLocale(): AdminLocaleContextValue {
  return useContext(AdminLocaleContext);
}
