import {ClerkProvider} from "@clerk/nextjs";
import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "../components/CartProvider";
import { LikedProvider } from "../components/LikedProvider";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export const metadata: Metadata = {
  title: { default: "Nike Replika | Move your own way", template: "%s | Nike Replika" },
  description: "Entdecke Sneaker und Studio Motion. Finde deinen Look, merke deine Favoriten und shoppe in deinem Tempo.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="de"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">
        <ClerkProvider>
          <CartProvider>
          <LikedProvider>
          <a className="skip-link" href="#main-content">Zum Inhalt</a>
          <Navbar />
          <div id="main-content" className="site-content" tabIndex={-1}>{children}</div>
          <Footer />
          </LikedProvider>
          </CartProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}