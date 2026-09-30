"use client"
import { useEffect, useState } from "react"
import { useCart } from "./CartProvider"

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
    const { addItem } = useCart()
    const [justAdded, setJustAdded] = useState(false)

    useEffect(() => {
        if (!justAdded) return
        const timeout = setTimeout(() => setJustAdded(false), 1500)
        return () => clearTimeout(timeout)
    }, [justAdded])

    const handleAddToCart = () => {
        if (onAddToCart) {
            onAddToCart()
        } else if (productId) {
            addItem(productId)
        }
        setJustAdded(true)
    }

    return (
        <div className="w-64">
            <div className="w-full aspect-square bg-gray-100 rounded-xl overflow-hidden">
                <img
                    src={image}
                    alt={name}
                    className="w-full h-full object-contain"
                />
            </div>

            <div className="flex flex-col gap-0.5 pt-3">
                {status && <p className="text-sm font-semibold text-orange-600">{status}</p>}
                <h3 className="text-base font-semibold text-black">{name}</h3>
                {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
                <p className="text-sm text-black mt-1">{price}</p>
            </div>

            <button
                type="button"
                onClick={handleAddToCart}
                className="mt-3 w-full cursor-pointer rounded-4xl bg-black px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800"
            >
                {justAdded ? "✓ Hinzugefügt" : "In den Warenkorb"}
            </button>
        </div>
    )
}

export default Card
