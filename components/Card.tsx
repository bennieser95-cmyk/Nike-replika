"use client"
import { useEffect, useState } from "react"
import Image from "next/image"
import { useCart } from "./CartProvider"
import { useLiked } from "./LikedProvider"
import { HeartIcon } from "./Icons"
import { MAX_QUANTITY_PER_ITEM } from "../lib/products"

type CardProps = {
    productId?: string
    name: string
    subtitle?: string
    status?: string
    price: string
    image: string
    onAddToCart?: () => void
}

const Card = ({ productId, name, subtitle, status, price, image, onAddToCart }: CardProps) => {
    const { addItem, items, isLoaded: cartLoaded } = useCart()
    const { likedIds, toggleLike, isLoaded } = useLiked()
    const [justAdded, setJustAdded] = useState(false)
    const liked = !!productId && likedIds.includes(productId)
    const atLimit = items.some((item) => item.productId === productId && item.quantity >= MAX_QUANTITY_PER_ITEM)

    useEffect(() => {
        if (!justAdded) return
        const timeout = setTimeout(() => setJustAdded(false), 1500)
        return () => clearTimeout(timeout)
    }, [justAdded])

    const handleAddToCart = () => {
        if (!cartLoaded || atLimit || (!onAddToCart && !productId)) return
        if (onAddToCart) {
            onAddToCart()
        } else if (productId) {
            addItem(productId)
        }
        setJustAdded(true)
    }

    return (
        <article className="product-card">
            <div className="product-image">
                <Image
                    src={image}
                    alt={name}
                    fill
                    sizes="(max-width: 600px) 50vw, (max-width: 1000px) 33vw, 25vw"
                    className="object-cover"
                />
                {status && <span className="product-badge">{status}</span>}
                {productId && (
                    // isLoaded wird erst nach dem Mount gesetzt; toggleLike() prüft es selbst,
                    // daher hier nicht über "disabled" abbilden (verursacht sonst Hydration-Mismatch).
                    <button className="like-button" type="button"
                        aria-label={`${name} ${liked ? "aus der Merkliste entfernen" : "merken"}`}
                        aria-pressed={liked} onClick={() => toggleLike(productId)}>
                        <HeartIcon filled={liked} />
                    </button>
                )}
            </div>

            <div className="product-info">
                <h3>{name}</h3>
                {subtitle && <p className="muted">{subtitle}</p>}
                <p className="product-price">{price}</p>
            </div>

            <button
                type="button"
                onClick={handleAddToCart}
                // cartLoaded wird erst nach dem Mount gesetzt; handleAddToCart() prüft es selbst,
                // daher hier nicht über "disabled" abbilden (verursacht sonst Hydration-Mismatch).
                disabled={atLimit || (!productId && !onAddToCart)}
                className="card-cart-button"
                aria-label={`${name}: ${atLimit ? "Maximale Menge im Warenkorb" : "In den Warenkorb"}`}
            >
                <span aria-live="polite">{atLimit ? "Maximale Menge erreicht" : justAdded ? "✓ Hinzugefügt" : "In den Warenkorb"}</span>
            </button>
        </article>
    )
}

export default Card
