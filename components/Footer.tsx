import Link from "next/link"

export default function Footer() {
    return (
        <footer className="site-footer">
            <div className="page-shell">
                <div className="footer-grid">
                    <div>
                        <Link href="/" className="brand"><span className="brand-mark" aria-hidden="true">↗</span> NIKE REPLIKA</Link>
                        <h2>BEWEG DICH.<br />BLEIB DU.</h2>
                        <p>Dein Alltag. Dein Tempo. Dein nächster Lieblingslook.</p>
                    </div>
                    <nav aria-label="Shop im Footer">
                        <h3>SHOP</h3>
                        <Link href="/shop">Alle Produkte</Link>
                        <Link href="/shop?category=shop">Sneaker</Link>
                        <Link href="/collections#studio-motion">Studio Motion</Link>
                    </nav>
                    <nav aria-label="Entdecken im Footer">
                        <h3>ENTDECKEN</h3>
                        <Link href="/collections">Collections</Link>
                        <Link href="/explore">Explore</Link>
                        <Link href="/liked">Deine Merkliste</Link>
                    </nav>
                    <nav aria-label="Warenkorb im Footer">
                        <h3>DEIN EINKAUF</h3>
                        <Link href="/cart">Warenkorb</Link>
                        <Link href="/shop">Weiter shoppen</Link>
                        <p>Preise in EUR.</p>
                    </nav>
                    <nav aria-label="Rechtliches im Footer">
                        <h3>RECHTLICHES</h3>
                        <Link href="/agb">AGB</Link>
                        <Link href="/impressum">Impressum</Link>
                        <Link href="/datenschutz">Datenschutz</Link>
                    </nav>
                </div>
                <div className="footer-bottom"><span>Deutschland / Deutsch</span><span>NIKE REPLIKA · Demo-Shop, kein offizieller Nike-Shop.</span></div>
            </div>
        </footer>
    )
}
