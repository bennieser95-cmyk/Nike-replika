import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = { title: "Explore" };

export default function Explore() {
  return (
    <main className="page-shell explore-page">
      <header className="page-heading"><p className="eyebrow">Dein Look beginnt mit einer Idee.</p><h1>BEYOND THE FIT<span className="orange-dot">.</span></h1><p>Sneaker, Studio Motion und neue Perspektiven für deinen Alltag.</p></header>

      <div className="explore-grid">
        <Link href="#dein-tempo" className="image-tile explore-lead"><Image src="/products/editorial/sneaker-detail.jpg" alt="Nike Vomero Premium im Detail" fill preload sizes="(max-width: 700px) 100vw, 66vw" /><div className="campaign-topline"><span>THE EVERYDAY ISSUE</span><span>01</span></div><div className="tile-copy"><p className="eyebrow">Sneaker / Ein neuer Blick</p><h2>MORE THAN<br />A PAIR.</h2><span className="tile-link">Die Sneaker-Notizen <span aria-hidden="true">↗</span></span></div></Link>
        <Link href="#studio-im-alltag" className="image-tile explore-studio"><Image src="/products/editorial/studio-detail.jpg" alt="Studio Motion Hoodie im Detail" fill sizes="(max-width: 700px) 100vw, 33vw" /><div className="tile-copy"><p className="eyebrow">Studio Motion / Everyday Edit</p><h2>OFF DUTY.<br />STILL YOU.</h2><span className="tile-link">Essentials neu denken <span aria-hidden="true">↗</span></span></div></Link>
        <Link href="#dein-look" className="explore-style"><div><p className="eyebrow">Style / Deine Spielregeln</p><h2>ALL DAY.<br />ALL YOU.</h2><span className="tile-link">Die Outfit-Notizen <span aria-hidden="true">↗</span></span></div><div className="style-image"><Image src="/products/Studio Motion/1.jpg" alt="Studio Motion Sweatshirt als Everyday Essential" fill sizes="(max-width: 700px) 50vw, 33vw" /></div></Link>
        <Link href="/collections" className="explore-quote"><span className="eyebrow">Eine kleine Erinnerung</span><h2>YOU DON&apos;T<br />HAVE TO FIT IN.<br />JUST FEEL GOOD.</h2><span className="tile-link">Finde deine Essentials <span aria-hidden="true">↗</span></span></Link>
      </div>

      <section className="editorial-section story-section" aria-labelledby="field-notes-title">
        <div className="section-heading"><div><p className="eyebrow">Notizen für unterwegs</p><h2 id="field-notes-title">THE FIELD NOTES.</h2></div><span className="edition-label">WENIGER MÜSSEN. MEHR MACHEN.</span></div>
        <article className="field-note" id="dein-tempo"><span className="note-number">01</span><div><p className="eyebrow">Dein Paar. Dein Tempo.</p><h3>EIN SNEAKER.<br />DEIN STATEMENT.</h3></div><div className="note-body"><p>Vomero Premium, Air Max 90 oder Air Jordan 1 Low: Schon ein anderes Paar gibt deinem Look eine neue Richtung. Schau nicht nur auf den Namen, sondern auf die Linien, Farben und Details, die dir gefallen.</p><p>Beginne mit einer Kombination, die du kennst. Deine Lieblingshose, ein schlichtes Oberteil und ein neuer Sneaker. So bleibt der Look deiner und bekommt trotzdem einen frischen Akzent.</p><Link href="/shop?category=shop" className="text-link">Die Sneaker-Edit entdecken <span aria-hidden="true">↗</span></Link></div></article>
        <article className="field-note" id="studio-im-alltag"><span className="note-number">02</span><div><p className="eyebrow">Studio Motion im Alltag</p><h3>WENIGE PIECES.<br />VIELE IDEEN.</h3></div><div className="note-body"><p>Hoodie, Sweatshirt, Zipper, Shorts oder Hose: Studio Motion bietet dir die Bausteine, nicht die Regeln. Trage die Pieces zusammen oder kombiniere sie mit den Favoriten, die schon in deinem Schrank liegen.</p><p>Ein Hoodie zur Shorts wirkt anders als ein Zipper zur langen Hose. Wechsle ein Teil, behalte den Rest. Manchmal beginnt ein neuer Lieblingslook genau so einfach.</p><Link href="/collections#studio-motion" className="text-link">Studio Motion entdecken <span aria-hidden="true">↗</span></Link></div></article>
        <article className="field-note" id="dein-look"><span className="note-number">03</span><div><p className="eyebrow">Dein Look</p><h3>KEIN DRESSCODE.<br />DEIN AUSDRUCK.</h3></div><div className="note-body"><p>Ein gutes Outfit passt nicht nur zusammen. Es passt zu deinem Tag. Beginne mit einem Piece, das du gern trägst: deinem Hoodie, einer lockeren Hose oder dem Paar Sneaker, das immer geht.</p><p>Spiele mit Proportionen statt mit Regeln. Ein weiter Zipper, schlichte Shorts, ein markanter Schuh. Wenige Teile reichen, wenn sie sich richtig anfühlen.</p><Link href="/collections" className="text-link">Studio Motion kombinieren <span aria-hidden="true">↗</span></Link></div></article>
      </section>
    </main>
  );
}
