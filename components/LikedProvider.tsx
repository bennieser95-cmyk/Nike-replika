"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { getProductById, products } from "../lib/products"

const STORAGE_KEY = "nike-replika-liked"

function parseLikes(raw: string | null): string[] {
    try {
        const value: unknown = JSON.parse(raw ?? "[]")
        return Array.isArray(value)
            ? [...new Set(value.filter((id): id is string => typeof id === "string" && !!getProductById(id)))]
            : []
    } catch {
        return []
    }
}

type LikedContextValue = {
    likedIds: string[]
    isLoaded: boolean
    persistenceAvailable: boolean
    toggleLike: (id: string) => void
}

const LikedContext = createContext<LikedContextValue | null>(null)

export function LikedProvider({ children }: { children: React.ReactNode }) {
    const [likedIds, setLikedIds] = useState<string[]>([])
    const [isLoaded, setIsLoaded] = useState(false)
    const [persistenceAvailable, setPersistenceAvailable] = useState(true)

    useEffect(() => {
        try {
            // Browser-Speicher erst nach der Hydration lesen.
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setLikedIds(parseLikes(window.localStorage.getItem(STORAGE_KEY)))
        } catch {
            setPersistenceAvailable(false)
        }
        setIsLoaded(true)

        function syncLikes(event: StorageEvent) {
            if (event.key === STORAGE_KEY || event.key === null) {
                setLikedIds(parseLikes(event.newValue))
            }
        }
        window.addEventListener("storage", syncLikes)
        return () => window.removeEventListener("storage", syncLikes)
    }, [])

    const toggleLike = useCallback((id: string) => {
        if (!isLoaded || !getProductById(id)) return
        const next = likedIds.includes(id) ? likedIds.filter((item) => item !== id) : [...likedIds, id]
        setLikedIds(next)
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
            setPersistenceAvailable(true)
        } catch {
            setPersistenceAvailable(false)
        }
    }, [isLoaded, likedIds])

    const value = useMemo(
        () => ({ likedIds, isLoaded, persistenceAvailable, toggleLike }),
        [likedIds, isLoaded, persistenceAvailable, toggleLike]
    )

    return <LikedContext.Provider value={value}>{children}</LikedContext.Provider>
}

export function useLiked() {
    const context = useContext(LikedContext)
    if (!context) throw new Error("useLiked muss innerhalb von <LikedProvider> verwendet werden")
    return {
        ...context,
        likedProducts: products.filter((product) => context.likedIds.includes(product.id)),
    }
}
