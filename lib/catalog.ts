import { products, type Product } from "./products"

export const catalogCategories = [
    { value: "all", label: "Alle Produkte" },
    { value: "shop", label: "Sneaker" },
    { value: "collections", label: "Studio Motion" },
] as const

export type CatalogCategory = (typeof catalogCategories)[number]["value"]
export type CatalogSort = "featured" | "price-asc" | "price-desc"

export function parseCatalogCategory(value: unknown): CatalogCategory {
    return catalogCategories.find((category) => category.value === value)?.value ?? "all"
}

export const catalogPriceLimit = Math.ceil(Math.max(0, ...products.map((product) => product.priceInCents)) / 1000) * 1000

export type CatalogFilters = {
    category: CatalogCategory
    minPrice: number
    maxPrice: number
    sort: CatalogSort
}

export function filterProducts(catalog: Product[], filters: CatalogFilters): Product[] {
    const result = catalog.filter((product) =>
        (filters.category === "all" || product.category === filters.category) &&
        product.priceInCents >= filters.minPrice &&
        product.priceInCents <= filters.maxPrice
    )

    if (filters.sort === "price-asc") result.sort((a, b) => a.priceInCents - b.priceInCents)
    if (filters.sort === "price-desc") result.sort((a, b) => b.priceInCents - a.priceInCents)
    return result
}
