"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { SignInButton, SignUpButton, Show, UserButton } from "@clerk/nextjs"
import { useCart } from "./CartProvider"
import { useLiked } from "./LikedProvider"
import { BagIcon, HeartIcon, UserIcon, UserPlusIcon } from "./Icons"

const Navbar = () => {
    const { totalQuantity } = useCart()
    const { likedIds } = useLiked()
    const pathname = usePathname()

    return (
        <header className="site-header">
            <Link className="brand" href="/" aria-label="Nike Replika – Startseite">
                <span className="brand-mark" aria-hidden="true">↗</span> STUDIO MOTION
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
                <Show when="signed-out">
                    <SignInButton mode="modal">
                        <button className="icon-button" type="button" aria-label="Anmelden">
                            <UserIcon />
                        </button>
                    </SignInButton>
                    <SignUpButton mode="modal">
                        <button className="icon-button" type="button" aria-label="Registrieren">
                            <UserPlusIcon />
                        </button>
                    </SignUpButton>
                </Show>
                <Show when="signed-in">
                    <UserButton />
                </Show>
            </div>
        </header>
    )
}

export default Navbar
