import Image from "next/image";
import Link from "next/link";
import Card from "../components/Card";
import { formatPrice, getProductsByCategory } from "../lib/products";

const favorites = getProductsByCategory("shop").slice(0, 2);

export default function Home() {
  return (
    <main className="page-shell home-page">
      <header className="home-heading">
        <div className="heading-kicker"><span className="eyebrow">Für alles, was dich bewegt.</span><span className="edition-label">EVERYDAY ATHLETES / VOL. 01</span></div>
        <h1>MOVE YOUR<br className="mobile-break" /> OWN WAY<span className="orange-dot">.</span></h1>
        <div className="heading-bottom"><p>Kein richtig. Kein falsch. Nur dein nächster Schritt.</p><Link className="text-link" href="/shop">Deinen Look finden <span aria-hidden="true">↗</span></Link></div>
      </header>

      <section className="home-hero image-tile" aria-labelledby="hero-title">
        <Image src="/Home/Hero.jpg" alt="Looks aus der Studio Motion Kollektion" fill preload sizes="100vw" />
        <div className="hero-topline"><span>STUDIO MOTION</span><span>MADE FOR YOUR EVERYDAY.</span></div>
        <div className="tile-copy hero-copy">
          <p className="eyebrow">Weniger Regeln. Mehr Bewegung.</p>
          <h2 id="hero-title">NOT A UNIFORM.<br />A STATE OF MIND.</h2>
          <Link href="/collections#studio-motion" className="button button-white">Kollektion entdecken <span aria-hidden="true">↗</span></Link>
        </div>
      </section>

      <section className="editorial-section" aria-labelledby="rotation-title">
        <div className="section-heading"><div><p className="eyebrow">Deine tägliche Rotation</p><h2 id="rotation-title">GOOD MOVES ONLY.</h2></div><Link className="text-link" href="/shop">Alle Produkte <span aria-hidden="true">↗</span></Link></div>
        <div className="home-bento">
          <Link className="image-tile sneaker-tile" href="/explore#dein-tempo">
            <Image src="/Home/sneakers.jpg" alt="Nike Vomero Premium Sneaker" fill sizes="(max-width: 700px) 100vw, 50vw" />
            <div className="tile-copy"><p className="eyebrow">Nike Vomero Premium / Die Sneaker-Edit</p><h3>FIND YOUR<br />NEXT PAIR.</h3><span className="tile-link">Lass dich inspirieren <span aria-hidden="true">↗</span></span></div>
          </Link>
          {favorites.map((product) => <Card key={product.id} productId={product.id} name={product.name} subtitle="Sneaker · Dein Alltags-Upgrade" price={formatPrice(product.priceInCents)} image={`/Home/${product.id}.jpg`} />)}
          <Link className="statement-tile" href="/collections"><span className="eyebrow">Von früh bis spät.</span><h3>LESS RULES.<br />MORE YOU.</h3><p>Komfort ist kein Kompromiss.<br />Studio Motion ist der Beweis.</p><span className="tile-link">Studio Motion entdecken <span aria-hidden="true">↗</span></span><span className="statement-arrow" aria-hidden="true">↗</span></Link>
          <Link className="image-tile detail-tile" href="/shop?category=shop">
            <Image src="/Home/detail.jpg" alt="Nike Air Max 90 im Detail" fill sizes="(max-width: 700px) 100vw, 50vw" />
            <div className="tile-copy"><p className="eyebrow">Nike Air Max 90 / Näher hinsehen</p><h3>IT&apos;S IN<br />THE DETAILS.</h3><span className="tile-link">Sneaker entdecken <span aria-hidden="true">↗</span></span></div>
          </Link>
        </div>
      </section>

      <section className="home-finish" aria-labelledby="finish-title">
        <div><p className="eyebrow">Inspiration statt Anleitung</p><h2 id="finish-title">YOUR NEXT<br />CHAPTER.</h2><p>Lieblingsstücke neu kombinieren. Studio Motion und Sneaker, ganz nach deinem Geschmack.</p><Link href="/explore" className="button">Explore entdecken <span aria-hidden="true">↗</span></Link></div>
        <Link className="finish-image" href="/explore#studio-im-alltag" aria-label="Studio Motion im Alltag: die Story lesen"><Image src="/Home/studio.jpg" alt="Studio Motion Hoodie" fill sizes="(max-width: 700px) 100vw, 50vw" /><span>MAKE ROOM FOR YOURSELF. <span aria-hidden="true">↗</span></span></Link>
      </section>
    </main>
  );
}
