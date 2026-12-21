import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Study Hall & Seat Reservation",
  description: "90-seat study hall seat reservation and management portal.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
