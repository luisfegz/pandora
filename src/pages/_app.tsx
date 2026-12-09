
import "@/styles/globals.css";
import type { AppProps } from "next/app";
import localFont from "next/font/local";
import { CartContextProvider } from "../../components/global/CartContext.js";
import WelcomePopup from "../../components/global/WelcomePopup.js";

// Pandoras Latam: Cinzel para títulos, Inter para texto

const heading = localFont({
  src: "../fonts/Cinzel-Variable.ttf",
  weight: "400 900",
  variable: "--font-heading",
  display: "swap",
});

const body = localFont({
  src: "../fonts/Inter-Variable.ttf",
  weight: "100 900",
  variable: "--font-body",
  display: "swap",
});

export default function App({ Component, pageProps }: AppProps) {
  return (
    <main className={`${heading.variable} ${body.variable} font-body`}>
      <CartContextProvider>
        <Component {...pageProps} />
        <WelcomePopup />
      </CartContextProvider>
    </main>
  );
}
