"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useCart } from "./CartProvider"
import { useLiked } from "./LikedProvider"
import { BagIcon, HeartIcon } from "./Icons"

const Navbar = () => {
    const { totalQuantity } = useCart()
    const { likedIds } = useLiked()
    const pathname = usePathname()

    return (
        <header className="site-header">
            <Link className="brand" href="/" aria-label="Nike Replika – Startseite">
                <span className="brand-mark" aria-hidden="true">↗</span> NIKE REPLIKA
            </Link>
            <nav className="main-nav" aria-label="Hauptnavigation">
                {[["/", "Home"], ["/shop", "Shop"], ["/collections", "Collections"], ["/explore", "Explore"]].map(([href, label]) => (
                    <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>{label}</Link>
                ))}
            </nav>
            <div className="header-actions">
                <Link className="icon-button" href="/liked" aria-label={`Merkliste (${likedIds.length} Produkte)`}>
                    <HeartIcon />
                    {likedIds.length > 0 && <span className="count-badge">{likedIds.length}</span>}
                </Link>
                <Link className="icon-button" href="/cart" aria-label={`Warenkorb (${totalQuantity} Artikel)`}>
                    <BagIcon />
                    {totalQuantity > 0 && <span className="count-badge">{totalQuantity}</span>}
                </Link>
            </div>
        </header>
    )
}

export default Navbar
