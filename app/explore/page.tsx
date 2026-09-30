import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = { title: "Explore" };

export default function Explore() {
  return (
    <main className="page-shell explore-page">
      <header className="page-heading"><p className="eyebrow">Bewegung beginnt mit einer Idee.</p><h1>BEYOND THE FIT<span className="orange-dot">.</span></h1><p>Perspektiven für deinen Alltag. Nicht für deinen nächsten Rekord.</p></header>

      <div className="explore-grid">
        <Link href="#dein-tempo" className="image-tile explore-lead"><Image src="/products/editorial/running.jpg" alt="Eine neue Perspektive auf die tägliche Laufrunde" fill preload sizes="(max-width: 700px) 100vw, 66vw" /><div className="campaign-topline"><span>THE MOVEMENT ISSUE</span><span>01</span></div><div className="tile-copy"><p className="eyebrow">Mindset / 2 Min. Inspiration</p><h2>NO FINISH LINE.<br />JUST YOU.</h2><span className="tile-link">Dein Tempo finden <span aria-hidden="true">↗</span></span></div></Link>
        <Link href="#bewegung-im-alltag" className="image-tile explore-training"><Image src="/products/editorial/training.jpg" alt="Training als Teil des Alltags" fill sizes="(max-width: 700px) 100vw, 33vw" /><div className="tile-copy"><p className="eyebrow">Alltag / Kleine Routinen</p><h2>START<br />SOMEWHERE.</h2><span className="tile-link">Einfach anfangen <span aria-hidden="true">↗</span></span></div></Link>
        <Link href="#dein-look" className="explore-style"><div><p className="eyebrow">Style / Deine Spielregeln</p><h2>ALL DAY.<br />ALL YOU.</h2><span className="tile-link">Die Outfit-Notizen <span aria-hidden="true">↗</span></span></div><div className="style-image"><Image src="/products/Studio Motion/1.jpg" alt="Studio Motion Sweatshirt als Everyday Essential" fill sizes="(max-width: 700px) 50vw, 33vw" /></div></Link>
        <Link href="/collections" className="explore-quote"><span className="eyebrow">Eine kleine Erinnerung</span><h2>YOU DON&apos;T<br />HAVE TO FIT IN.<br />JUST FEEL GOOD.</h2><span className="tile-link">Finde deine Essentials <span aria-hidden="true">↗</span></span></Link>
      </div>

      <section className="editorial-section story-section" aria-labelledby="field-notes-title">
        <div className="section-heading"><div><p className="eyebrow">Notizen für unterwegs</p><h2 id="field-notes-title">THE FIELD NOTES.</h2></div><span className="edition-label">WENIGER MÜSSEN. MEHR MACHEN.</span></div>
        <article className="field-note" id="dein-tempo"><span className="note-number">01</span><div><p className="eyebrow">Dein Tempo</p><h3>NICHT SCHNELLER.<br />MEHR BEI DIR.</h3></div><div className="note-body"><p>Die beste Strecke ist nicht unbedingt die längste. Manchmal ist es die Runde um den Block, ohne Blick auf die Uhr. Lass die Zahlen zu Hause und nimm wahr, was um dich herum passiert.</p><p>Such dir einen vertrauten Weg. Geh los, lauf ein Stück, mach eine Pause. Es gibt heute nichts zu beweisen. Nur einen Anfang zu machen.</p><Link href="/shop?category=shop" className="text-link">Sneaker für deine Wege <span aria-hidden="true">↗</span></Link></div></article>
        <article className="field-note" id="bewegung-im-alltag"><span className="note-number">02</span><div><p className="eyebrow">Bewegung im Alltag</p><h3>KLEINE PAUSE.<br />NEUE ENERGIE.</h3></div><div className="note-body"><p>Nicht jeder Tag braucht einen Trainingsplan. Ein Spaziergang in der Mittagspause, ein bisschen Dehnen nach langem Sitzen oder die Treppe statt des Aufzugs: Bewegung darf unkompliziert sein.</p><p>Mach dir Platz für einen Moment, der nur dir gehört. Leg das Handy weg, lockere die Schultern und entscheide selbst, was dir heute guttut.</p><Link href="/collections#studio-motion" className="text-link">Essentials zum Wohlfühlen <span aria-hidden="true">↗</span></Link></div></article>
        <article className="field-note" id="dein-look"><span className="note-number">03</span><div><p className="eyebrow">Dein Look</p><h3>KEIN DRESSCODE.<br />DEIN AUSDRUCK.</h3></div><div className="note-body"><p>Ein gutes Outfit passt nicht nur zusammen. Es passt zu deinem Tag. Beginne mit einem Piece, das du gern trägst: deinem Hoodie, einer lockeren Hose oder dem Paar Sneaker, das immer geht.</p><p>Spiele mit Proportionen statt mit Regeln. Ein weiter Zipper, schlichte Shorts, ein markanter Schuh. Wenige Teile reichen, wenn sie sich richtig anfühlen.</p><Link href="/collections" className="text-link">Studio Motion kombinieren <span aria-hidden="true">↗</span></Link></div></article>
      </section>
    </main>
  );
}
