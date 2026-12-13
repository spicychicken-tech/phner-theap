export default function AdminAuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#f7f5ef] px-4 py-10">
      {children}
    </main>
  );
}
