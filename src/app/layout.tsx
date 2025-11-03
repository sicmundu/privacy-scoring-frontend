import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppWalletProvider } from "../components/WalletProvider";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Privacy Scoring - Private Access Control",
  description: "Secure, private eligibility verification using encrypted computation",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased flex flex-col min-h-screen`}>
        <AppWalletProvider>
          <Header />
          <main className="flex-1">
            {children}
          </main>
          <Footer />
        </AppWalletProvider>
      </body>
    </html>
  );
}
