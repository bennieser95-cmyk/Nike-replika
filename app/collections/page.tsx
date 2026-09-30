import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Card from "../../components/Card";
import { formatPrice, getProductsByCategory } from "../../lib/products";

export const metadata: Metadata = { title: "Collections" };
const products = getProductsByCategory("collections");

export default function Collections() {
  return (
    <main className="page-shell collections-page">
      <header className="page-heading"><p className="eyebrow">Zusammen besser. Genau wie du und dein Look.</p><h1>THE COLLECTIONS<span className="orange-dot">.</span></h1><p>Keine Dresscodes. Nur Lieblingsstücke, die mit dir Schritt halten.</p></header>

      <div className="campaign-grid">
        <Link href="#studio-motion" className="image-tile collection-campaign">
          <Image src="/products/Studio Motion/4.jpg" alt="Studio Motion Zipper im sportlichen Look" fill preload sizes="(max-width: 700px) 100vw, 66vw" />
          <div className="campaign-topline"><span>01 / STUDIO MOTION</span><span aria-hidden="true">↗</span></div>
          <div className="tile-copy"><p className="eyebrow">Komfort, der weitergeht.</p><h2>OFF DUTY.<br />ON POINT.</h2><span className="tile-link">Die Kollektion shoppen <span aria-hidden="true">↓</span></span></div>
        </Link>
        <Link href="/shop?category=shop" className="sneaker-campaign">
          <span className="eyebrow">02 / Die Sneaker-Edit</span>
          <h2>SOLE<br />MATES.</h2>
          <div className="campaign-product"><Image src="/products/shoes/3.jpg" alt="Air Jordan 1 Low" fill sizes="(max-width: 700px) 100vw, 33vw" /></div>
          <span className="tile-link">Dein nächstes Paar <span aria-hidden="true">↗</span></span>
        </Link>
      </div>

      <section className="editorial-section" id="studio-motion" aria-labelledby="studio-title">
        <div className="section-heading"><div><p className="eyebrow">Sechs Pieces. Unendlich viele Tage.</p><h2 id="studio-title">STUDIO MOTION.</h2><p className="muted">Vom ersten Kaffee bis zum letzten Plan. Mach es dir leicht.</p></div><span className="item-count">{products.length} Produkte</span></div>
        <div className="product-grid">
          {products.map((product) => <Card key={product.id} productId={product.id} name={product.name} subtitle="Studio Motion · Everyday Essentials" price={formatPrice(product.priceInCents)} image={product.image} />)}
        </div>
      </section>

      <section className="collection-note" aria-labelledby="collection-note-title"><p className="eyebrow">Ein Look. Dein Leben.</p><h2 id="collection-note-title">WEAR IT YOUR WAY.</h2><p>Hoodie zu Shorts. Zipper zu Sneakern. Oder ganz anders. Die besten Kombinationen sind die, in denen du dich wie du selbst fühlst.</p><Link className="text-link" href="/explore#dein-look">Mehr als ein Outfit <span aria-hidden="true">↗</span></Link></section>
    </main>
  );
}
