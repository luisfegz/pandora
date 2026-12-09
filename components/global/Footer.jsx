import React, { useState } from "react";
import Link from "next/link";
import { Truck, ShieldCheck, RefreshCcw, MessageCircle } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "../ui/alert";
import { HumoLogo } from "./Navbar";

// Datos de contacto de Pandoras Latam
export const WHATSAPP_NUMBER = "3158659218";
// PENDIENTE: correo y dirección de Pandoras Latam
export const STORE_EMAIL = "";
export const STORE_ADDRESS = "";
const SOCIAL = [
  { name: "Instagram", icon: "logo-instagram", link: "#" },
  { name: "Facebook", icon: "logo-facebook", link: "#" },
  { name: "TikTok", icon: "logo-tiktok", link: "#" },
];

const COLUMNS = [
  {
    title: "Sobre nosotros",
    links: [
      { name: "Cambios, garantías y devoluciones", href: "/politicas#garantias" },
      { name: "Tratamiento de datos personales", href: "/politicas#datos-personales" },
      { name: "Términos y condiciones", href: "/politicas#terminos" },
    ],
  },
  {
    title: "Categorías",
    links: [
      { name: "Ver todos", href: "/todo" },
      { name: "Categorías", href: "/categorias" },
      { name: "Buscar", href: "/search" },
    ],
  },
  {
    title: "Ayuda & contacto",
    links: [
      { name: "Escríbenos por WhatsApp", href: `https://wa.me/57${WHATSAPP_NUMBER}` },
      STORE_EMAIL && { name: STORE_EMAIL, href: `mailto:${STORE_EMAIL}` },
      STORE_ADDRESS && { name: STORE_ADDRESS }, // solo texto
      { name: "Tu carrito", href: "/cart" },
    ],
  },
];

const TRUST = [
  { icon: MessageCircle, title: "Contáctanos", text: "Asesoría por WhatsApp" },
  { icon: ShieldCheck, title: "Pagos seguros", text: "Compra con confianza" },
  { icon: RefreshCcw, title: "Fáciles devoluciones", text: "Según nuestras políticas" },
  { icon: Truck, title: "Envíos a todo el país", text: "Recíbelo en tu casa" },
];

export function TrustRow() {
  return (
    <section className="border-y border-humo-line bg-white">
      <div className="mx-auto grid max-w-[1400px] grid-cols-2 gap-6 px-4 py-8 md:grid-cols-4 md:px-10">
        {TRUST.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex flex-col items-center text-center gap-2">
            <Icon className="h-7 w-7 text-humo-ink" strokeWidth={1.2} />
            <span className="text-[13px] font-medium uppercase tracking-wide text-humo-ink">{title}</span>
            <span className="text-xs text-humo-muted">{text}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

const Footer = () => {
  const [userNumber, setUserNumber] = useState("");
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

  const handleInputChange = (e) => {
    const value = e.target.value.replace(/\D/g, ""); // Solo números
    if (value.length <= 10) setUserNumber(value);
  };

  const goToWhatsapp = () => {
    if (userNumber.length < 10) {
      setAlertMessage("El número debe tener 10 dígitos.");
      setAlertVisible(true);
      setTimeout(() => setAlertVisible(false), 3000);
      return;
    }
    const message = `Hola, mi número es ${userNumber} y quiero unirme al club de Pandoras Latam para recibir promociones.`;
    window.open(`https://wa.me/57${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank");
  };

  return (
    <footer className="w-full bg-white text-humo-ink">
      {alertVisible && (
        <div className="fixed top-[100px] left-1/2 -translate-x-1/2 z-50 px-4 w-full max-w-md">
          <Alert className="flex flex-col items-center gap-2 p-4 bg-white text-humo-ink rounded-[5px] shadow-lg border border-humo-line">
            <AlertTitle className="font-heading text-lg">¡Atención!</AlertTitle>
            <AlertDescription className="text-center text-sm">{alertMessage}</AlertDescription>
          </Alert>
        </div>
      )}

      {/* Newsletter / club */}
      <section className="bg-humo-soft">
        <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-14 text-center">
          <h2 className="humo-title">Únete al club</h2>
          <p className="mt-3 text-sm text-humo-muted">
            Recibe lanzamientos, ofertas y descuentos exclusivos en tu WhatsApp.
          </p>
          <div className="mt-6 flex w-full max-w-md flex-col gap-2 sm:flex-row">
            <input
              type="tel"
              inputMode="numeric"
              placeholder="Tu número de celular"
              value={userNumber}
              onChange={handleInputChange}
              maxLength={10}
              className="h-11 w-full shrink-0 sm:w-auto sm:flex-1 rounded-[5px] border border-humo-line bg-white px-4 text-sm outline-none focus:border-humo-ink"
            />
            <button onClick={goToWhatsapp} className="humo-btn h-11 uppercase tracking-wider">
              Únete
            </button>
          </div>
        </div>
      </section>

      {/* Columnas */}
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4 md:px-10">
        <div className="flex flex-col items-center sm:items-start gap-4">
          <HumoLogo className="sm:items-start" />
          <p className="text-xs leading-relaxed text-humo-muted text-center sm:text-left">
            Pulseras, charms y joyería Pandora 100% originales.
          </p>
          <div className="flex gap-3 text-xl">
            {SOCIAL.map((s) => (
              <a
                key={s.name}
                href={s.link}
                aria-label={s.name}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-humo-line hover:border-humo-ink"
              >
                <ion-icon name={s.icon}></ion-icon>
              </a>
            ))}
          </div>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title} className="text-center sm:text-left">
            <h3 className="mb-4 text-[13px] font-semibold uppercase tracking-[0.12em]">{col.title}</h3>
            <ul className="space-y-2.5">
              {col.links.filter(Boolean).map((l) => (
                <li key={l.name} className="break-words text-[13px] text-humo-grey">
                  {!l.href ? (
                    l.name
                  ) : l.href.startsWith("/") ? (
                    <Link href={l.href} className="transition-colors hover:text-humo-black">{l.name}</Link>
                  ) : (
                    <a href={l.href} className="transition-colors hover:text-humo-black" {...(l.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
                      {l.name}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-humo-line py-5 text-center text-xs text-humo-muted">
        © {new Date().getFullYear()} Pandoras Latam. Todos los derechos reservados.
      </div>
    </footer>
  );
};

export default Footer;
