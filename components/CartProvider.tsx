"use client"
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { MAX_QUANTITY_PER_ITEM, getProductById, type Product } from "../lib/products"

export type CartItem = {
    productId: string
    quantity: number
}

export type CartLine = CartItem & {
    product: Product
}

type CartContextValue = {
    items: CartItem[]
    lines: CartLine[]
    totalQuantity: number
    totalInCents: number
    isLoaded: boolean
    persistenceAvailable: boolean
    addItem: (productId: string, quantity?: number) => void
    removeItem: (productId: string) => void
    updateQuantity: (productId: string, quantity: number) => void
    clearCart: () => void
}

const STORAGE_KEY = "nike-replika-cart"

const CartContext = createContext<CartContextValue | null>(null)

const readStoredCart = (): CartItem[] => {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY)
        if (!raw) return []
        const parsed: unknown = JSON.parse(raw)
        if (!Array.isArray(parsed)) return []
        return parsed.filter(
            (item): item is CartItem =>
                typeof item?.productId === "string" &&
                Number.isInteger(item?.quantity) &&
                item.quantity > 0 &&
                getProductById(item.productId) !== undefined
        )
    } catch {
        return []
    }
}

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
    const [items, setItems] = useState<CartItem[]>([])
    const [isLoaded, setIsLoaded] = useState(false)
    const [persistenceAvailable, setPersistenceAvailable] = useState(true)

    // Warenkorb nach dem ersten Rendern aus dem localStorage laden
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setItems(readStoredCart())
        setIsLoaded(true)
    }, [])

    // Jede Änderung im localStorage speichern
    useEffect(() => {
        if (!isLoaded) return
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
        } catch {
            // Der Warenkorb bleibt bei blockiertem Browser-Speicher in dieser Sitzung nutzbar.
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setPersistenceAvailable(false)
        }
    }, [items, isLoaded])

    const addItem = useCallback((productId: string, quantity = 1) => {
        if (!getProductById(productId)) return
        setItems((current) => {
            const existing = current.find((item) => item.productId === productId)
            if (existing) {
                return current.map((item) =>
                    item.productId === productId
                        ? { ...item, quantity: Math.min(item.quantity + quantity, MAX_QUANTITY_PER_ITEM) }
                        : item
                )
            }
            return [...current, { productId, quantity: Math.min(quantity, MAX_QUANTITY_PER_ITEM) }]
        })
    }, [])

    const removeItem = useCallback((productId: string) => {
        setItems((current) => current.filter((item) => item.productId !== productId))
    }, [])

    const updateQuantity = useCallback((productId: string, quantity: number) => {
        setItems((current) =>
            quantity <= 0
                ? current.filter((item) => item.productId !== productId)
                : current.map((item) =>
                      item.productId === productId
                          ? { ...item, quantity: Math.min(quantity, MAX_QUANTITY_PER_ITEM) }
                          : item
                  )
        )
    }, [])

    const clearCart = useCallback(() => setItems([]), [])

    const value = useMemo<CartContextValue>(() => {
        const lines = items.flatMap((item) => {
            const product = getProductById(item.productId)
            return product ? [{ ...item, product }] : []
        })
        return {
            items,
            lines,
            totalQuantity: lines.reduce((sum, line) => sum + line.quantity, 0),
            totalInCents: lines.reduce((sum, line) => sum + line.quantity * line.product.priceInCents, 0),
            isLoaded,
            persistenceAvailable,
            addItem,
            removeItem,
            updateQuantity,
            clearCart,
        }
    }, [items, isLoaded, persistenceAvailable, addItem, removeItem, updateQuantity, clearCart])

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => {
    const context = useContext(CartContext)
    if (!context) {
        throw new Error("useCart muss innerhalb von <CartProvider> verwendet werden")
    }
    return context
}
