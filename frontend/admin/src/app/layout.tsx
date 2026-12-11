import type { Metadata } from "next";
import "@/styles/main.css";

export const metadata: Metadata = {
  title: "Phner Theap — Admin Console",
  description:
    "Admin console for managing ceremony categories, hosts, templates, plans, and orders.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700&family=Kantumruy+Pro:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#F5F8F6] text-[#152822]">
        {children}
      </body>
    </html>
  );
}
