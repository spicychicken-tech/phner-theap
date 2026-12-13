export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#fff7f6] px-4 py-12">
      {children}
    </main>
  );
}
