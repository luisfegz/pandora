import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Banners de Pandoras Latam (public/sliders). Proporción ~2.36:1
const SLIDES = [
  { src: "/sliders/coleccion-charms.png", alt: "Mujer sonriendo con pulsera de charms dorados y anillos", href: "/todo" },
  { src: "/sliders/regalos-navidad.png", alt: "Pulsera dorada con charms azules sobre fondo rosado navideño", href: "/todo" },
  { src: "/sliders/charms-temporada.png", alt: "Pulsera dorada con charms de estrella, reno y trineo sobre satín rosado", href: "/todo" },
];

const AUTOPLAY_MS = 5000;

export default function CarouselSlider() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = SLIDES.length;

  const goNext = () => setIndex((i) => (i + 1) % total);
  const goPrev = () => setIndex((i) => (i - 1 + total) % total);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(goNext, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [paused, total, index]);

  return (
    <div
      className="group relative w-full overflow-hidden bg-black"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className="flex transition-transform duration-700 ease-in-out"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {SLIDES.map((slide, i) => (
          <Link key={slide.src} href={slide.href} className="relative block w-full flex-shrink-0" tabIndex={i === index ? 0 : -1}>
            <div className="relative w-full aspect-[1926/816]">
              <Image
                src={slide.src}
                alt={slide.alt}
                fill
                sizes="100vw"
                priority={i === 0}
                className="object-cover"
              />
            </div>
          </Link>
        ))}
      </div>

      {/* Flechas */}
      <button
        onClick={goPrev}
        aria-label="Anterior"
        className="absolute left-3 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-humo-ink opacity-0 transition hover:bg-white group-hover:opacity-100 md:flex"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        onClick={goNext}
        aria-label="Siguiente"
        className="absolute right-3 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-humo-ink opacity-0 transition hover:bg-white group-hover:opacity-100 md:flex"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Puntos */}
      <div className="absolute bottom-2 md:bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-2">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            aria-label={`Ir al banner ${i + 1}`}
            className={`h-1.5 rounded-full transition-all ${i === index ? "w-6 bg-humo-gold" : "w-1.5 bg-white/70"}`}
          />
        ))}
      </div>
    </div>
  );
}
