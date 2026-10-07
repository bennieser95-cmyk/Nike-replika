"use client"
import { useState } from "react"
import { useCart } from "../../components/CartProvider"
import { MAX_QUANTITY_PER_ITEM, formatPrice } from "../../lib/products"

const CartPage = () => {
    const { lines, items, totalInCents, totalQuantity, isLoaded, persistenceAvailable, updateQuantity, removeItem, clearCart } = useCart()
    const [isRedirecting, setIsRedirecting] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleCheckout = async () => {
        setIsRedirecting(true)
        setError(null)
        try {
            const response = await fetch("/api/checkout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ items }),
            })
            const data: { url?: string; error?: string } = await response.json()
            if (!response.ok || !data.url) {
                throw new Error(data.error ?? "Unbekannter Fehler")
            }
            window.location.href = data.url
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unbekannter Fehler")
            setIsRedirecting(false)
        }
    }

    return (
        <div>
            <div className="mx-auto w-full max-w-4xl px-4 py-8">
                <h1 className="text-3xl font-bold mb-6">Warenkorb</h1>
                {!persistenceAvailable && <p role="status" className="mb-4">Dein Browser erlaubt das Speichern gerade nicht. Der Warenkorb bleibt nur bis zum Neuladen erhalten.</p>}

                {!isLoaded ? (
                    <p className="text-gray-500">Warenkorb wird geladen…</p>
                ) : lines.length === 0 ? (
                    <div className="flex flex-col items-start gap-4">
                        <p>Dein Warenkorb ist leer.</p>
                        <a href="/shop" className="text-white bg-black hover:bg-gray-800 px-4 py-2 rounded-4xl">
                            Weiter shoppen
                        </a>
                    </div>
                ) : (
                    <div className="flex flex-col gap-8 md:flex-row">
                        <ul className="flex flex-1 flex-col gap-4">
                            {lines.map((line) => (
                                <li key={line.productId} className="flex gap-4 rounded-xl bg-white p-3">
                                    <img
                                        src={line.product.image}
                                        alt={line.product.name}
                                        className="h-24 w-24 rounded-lg bg-gray-100 object-contain"
                                    />
                                    <div className="flex flex-1 flex-col justify-between">
                                        <div className="flex justify-between gap-2">
                                            <h2 className="font-semibold">{line.product.name}</h2>
                                            <p className="font-semibold">
                                                {formatPrice(line.product.priceInCents * line.quantity)}
                                            </p>
                                        </div>
                                        <p className="text-sm text-gray-500">
                                            {formatPrice(line.product.priceInCents)} pro Stück
                                        </p>
                                        <div className="flex items-center gap-3">
                                            <button
                                                type="button"
                                                aria-label="Menge verringern"
                                                onClick={() => updateQuantity(line.productId, line.quantity - 1)}
                                                className="h-8 w-8 cursor-pointer rounded-full border hover:bg-gray-100"
                                            >
                                                −
                                            </button>
                                            <span className="w-6 text-center">{line.quantity}</span>
                                            <button
                                                type="button"
                                                aria-label="Menge erhöhen"
                                                disabled={line.quantity >= MAX_QUANTITY_PER_ITEM}
                                                onClick={() => updateQuantity(line.productId, line.quantity + 1)}
                                                className="h-8 w-8 cursor-pointer rounded-full border hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                +
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => removeItem(line.productId)}
                                                className="ml-auto cursor-pointer text-sm text-gray-500 underline hover:text-black"
                                            >
                                                Entfernen
                                            </button>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>

                        <aside className="h-fit w-full rounded-xl bg-white p-5 md:w-72">
                            <h2 className="mb-4 text-xl font-bold">Zusammenfassung</h2>
                            <div className="flex justify-between text-sm">
                                <span>Artikel ({totalQuantity})</span>
                                <span>{formatPrice(totalInCents)}</span>
                            </div>
                            <div className="flex justify-between text-sm text-gray-500">
                                <span>Versand</span>
                                <span>Kostenlos</span>
                            </div>
                            <div className="mt-3 flex justify-between border-t pt-3 font-bold">
                                <span>Gesamt</span>
                                <span>{formatPrice(totalInCents)}</span>
                            </div>

                            <button
                                type="button"
                                onClick={handleCheckout}
                                disabled={isRedirecting}
                                className="mt-5 w-full cursor-pointer rounded-4xl bg-black px-4 py-3 font-semibold text-white hover:bg-gray-800 disabled:cursor-wait disabled:opacity-60"
                            >
                                {isRedirecting ? "Weiterleitung zu Stripe…" : "Zur Kasse"}
                            </button>
                            {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

                            <button
                                type="button"
                                onClick={clearCart}
                                className="mt-3 w-full cursor-pointer text-sm text-gray-500 underline hover:text-black"
                            >
                                Warenkorb leeren
                            </button>
                        </aside>
                    </div>
                )}
            </div>
        </div>
    )
}

export default CartPage
