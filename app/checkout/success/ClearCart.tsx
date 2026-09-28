"use client"
import { useEffect } from "react"
import { useCart } from "../../../components/CartProvider"

// Leert den Warenkorb, sobald die Erfolgsseite geladen wurde
const ClearCart = () => {
    const { clearCart, isLoaded } = useCart()

    useEffect(() => {
        if (isLoaded) clearCart()
    }, [isLoaded, clearCart])

    return null
}

export default ClearCart
