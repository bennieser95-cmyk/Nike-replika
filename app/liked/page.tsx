"use client"

import Link from "next/link"
import Card from "../../components/Card"
import { useLiked } from "../../components/LikedProvider"
import { formatPrice } from "../../lib/products"

export default function LikedPage() {
    const { likedProducts, isLoaded, persistenceAvailable } = useLiked()

    return (
        <main className="page-shell">
            <header className="page-heading liked-heading">
                <div><p className="eyebrow">FÜR SPÄTER. FÜR DICH.</p><h1>DEINE LIKES.</h1></div>
                <p>Deine Favoriten an einem Ort. Gespeichert in diesem Browser – ganz ohne Konto.</p>
            </header>
            {!persistenceAvailable && (
                <p role="status" className="mb-6">Dein Browser erlaubt das Speichern gerade nicht. Deine Likes bleiben nur bis zum Neuladen erhalten.</p>
            )}
            {!isLoaded ? <p role="status">Deine Merkliste wird geladen…</p> : likedProducts.length === 0 ? (
                <section className="empty-state">
                    <p className="eyebrow">DEIN LOOK WARTET SCHON</p>
                    <h2>Noch keine Favoriten.</h2>
                    <p>Tippe auf das Herz an einem Produkt. Hier kannst du es später wiederfinden und in den Warenkorb legen.</p>
                    <Link className="button" href="/shop">Shop entdecken ↗</Link>
                </section>
            ) : (
                <>
                    <div className="shop-toolbar">
                        <p role="status">{likedProducts.length} {likedProducts.length === 1 ? "gemerktes Produkt" : "gemerkte Produkte"}</p>
                        <Link href="/cart">Zum Warenkorb ↗</Link>
                    </div>
                    <div className="product-grid">
                        {likedProducts.map((product) => (
                            <Card key={product.id} productId={product.id} name={product.name}
                                subtitle={product.category === "shop" ? "Sneaker" : "Studio Motion"}
                                image={product.image} price={formatPrice(product.priceInCents)} />
                        ))}
                    </div>
                </>
            )}
        </main>
    )
}
