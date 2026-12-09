import React from "react";
import Link from "next/link";
import { GetServerSideProps } from "next";

import Navbar from "../../components/global/Navbar";
import Footer, { TrustRow } from "../../components/global/Footer.jsx";
import NewProducts from "../../components/global/NewProducts";
import { mongooseConnect } from "../../lib/mongoose";
import { Product } from "../../models/Product";
import { withCurrentPricesAll } from "../../lib/pricing.js";
import { Category } from "../../models/Category";
import CarouselSlider from "../../components/global/CarouselSlider";
// import PromoPopup from "../../components/global/PromoPopup";         // imagen de promo pendiente (la actual es de Beast Supply)

interface CategoryTile {
  _id: string;
  name: string;
}

interface HomeProps {
  newProducts: any[];
  mainCategories: CategoryTile[];
}

export default function Home({ newProducts, mainCategories }: HomeProps) {
  return (
    <main className="min-h-screen bg-white">
      <Navbar />

      {/* Carrusel de banners Pandoras Latam */}
      <section className="w-full">
        <CarouselSlider />
      </section>

      {/* Tiles de categorías (salen de la colección Category, sin cambios en el schema) */}
      {mainCategories?.length > 0 && (
        <section className="border-b border-humo-line">
          <div className="mx-auto flex max-w-[1400px] gap-3 overflow-x-auto px-4 py-8 md:flex-wrap md:justify-center md:px-10">
            {mainCategories.map((cat) => (
              <Link
                key={cat._id}
                href={"/categories/" + cat._id}
                className="flex h-24 w-32 shrink-0 items-center justify-center rounded-[5px] border border-humo-line bg-white px-3 text-center font-heading text-sm uppercase tracking-wider text-humo-ink transition-colors hover:border-humo-ink hover:bg-humo-ink hover:text-white md:h-28 md:w-40"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <NewProducts newProducts={newProducts} title="Lo nuevo" />

      <TrustRow />
      <Footer />
    </main>
  );
}

export const getServerSideProps: GetServerSideProps<HomeProps> = async () => {
  await mongooseConnect();
  // Límite de productos en "Lo nuevo"
  const newProducts = await Product.find({}, null, { sort: { _id: -1 }, limit: 12 });
  const categories = await Category.find({}, { name: 1, parent: 1 });
  const mainCategories = categories.filter((c: any) => !c.parent);
  return {
    props: {
      newProducts: withCurrentPricesAll(JSON.parse(JSON.stringify(newProducts))),
      mainCategories: JSON.parse(JSON.stringify(mainCategories)),
    },
  };
};
