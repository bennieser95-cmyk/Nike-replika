export type Product = {
    id: string
    name: string
    /** Preis in Cent (Stripe rechnet immer in der kleinsten Währungseinheit) */
    priceInCents: number
    image: string
    category: "shop" | "collections"
}

export const CURRENCY = "eur"
export const MAX_QUANTITY_PER_ITEM = 10

export const products: Product[] = [
    // Shop (Schuhe)
    { id: "shoe-1", name: "Nike Air Liquid Max", priceInCents: 21999, image: "/products/shoes/1.jpg", category: "shop" },
    { id: "shoe-2", name: "Nike Air Max Plus", priceInCents: 18999, image: "/products/shoes/2.jpg", category: "shop" },
    { id: "shoe-3", name: "Air Jordan 1 Low", priceInCents: 12999, image: "/products/shoes/3.jpg", category: "shop" },
    { id: "shoe-4", name: "Air Jordan 4 Retro", priceInCents: 20999, image: "/products/shoes/4.jpg", category: "shop" },
    { id: "shoe-5", name: "Nike Vomero Premium", priceInCents: 22999, image: "/products/shoes/5.jpg", category: "shop" },
    { id: "shoe-6", name: "Nike Mind 002", priceInCents: 13999, image: "/products/shoes/6.jpg", category: "shop" },
    { id: "shoe-7", name: "Nike Air Max 90", priceInCents: 15999, image: "/products/shoes/7.jpg", category: "shop" },

    // Collections (Studio Motion)
    { id: "studio-motion-1", name: "Studio Motion Sweatshirt", priceInCents: 6999, image: "/products/Studio Motion/1.jpg", category: "collections" },
    { id: "studio-motion-2", name: "Studio Motion Hoodie", priceInCents: 7500, image: "/products/Studio Motion/2.jpg", category: "collections" },
    { id: "studio-motion-3", name: "Studio Motion Shorts", priceInCents: 4999, image: "/products/Studio Motion/3.jpg", category: "collections" },
    { id: "studio-motion-4", name: "Studio Motion Zipper", priceInCents: 6499, image: "/products/Studio Motion/4.jpg", category: "collections" },
    { id: "studio-motion-5", name: "Studio Motion Hose", priceInCents: 5999, image: "/products/Studio Motion/5.jpg", category: "collections" },
    { id: "studio-motion-6", name: "Studio Motion Sport", priceInCents: 6499, image: "/products/Studio Motion/6.jpg", category: "collections" },
]

export const getProductById = (id: string) => products.find((product) => product.id === id)

export const getProductsByCategory = (category: Product["category"]) =>
    products.filter((product) => product.category === category)

const priceFormatter = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" })

export const formatPrice = (priceInCents: number) => priceFormatter.format(priceInCents / 100)
