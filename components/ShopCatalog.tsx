"use client"

import { Fragment, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import Card from "./Card"
import { formatPrice, products } from "../lib/products"
import { catalogCategories, catalogPriceLimit, filterProducts, type CatalogCategory, type CatalogSort } from "../lib/catalog"

function PriceField({ id, label, value, min, max, onCommit }: {
    id: string
    label: string
    value: number
    min: number
    max: number
    onCommit: (cents: number) => void
}) {
    const [draft, setDraft] = useState<string | null>(null)

    return (
        <label htmlFor={id}>{label}
            <input id={id} type="number" min={min / 100} max={max / 100} step="0.01"
                value={draft ?? value / 100}
                onChange={(event) => setDraft(event.target.value)}
                onBlur={(event) => {
                    if (event.target.value !== "") onCommit(event.target.valueAsNumber * 100)
                    setDraft(null)
                }}
                onKeyDown={(event) => {
                    if (event.key === "Enter") event.currentTarget.blur()
                }} />
        </label>
    )
}

export default function ShopCatalog({ initialCategory }: { initialCategory: CatalogCategory }) {
    const [category, setCategory] = useState(initialCategory)
    const [minPrice, setMinPrice] = useState(0)
    const [maxPrice, setMaxPrice] = useState(catalogPriceLimit)
    const [sort, setSort] = useState<CatalogSort>("featured")
    const [filtersVisible, setFiltersVisible] = useState(true)
    const visibleProducts = filterProducts(products, { category, minPrice, maxPrice, sort })
    const filtered = category !== "all" || minPrice > 0 || maxPrice < catalogPriceLimit

    function resetFilters() {
        setCategory("all")
        setMinPrice(0)
        setMaxPrice(catalogPriceLimit)
    }

    function updatePrice(bound: "min" | "max", value: number) {
        if (!Number.isFinite(value)) return
        const cents = Math.round(value)
        if (bound === "min") setMinPrice(Math.max(0, Math.min(cents, maxPrice)))
        else setMaxPrice(Math.min(catalogPriceLimit, Math.max(cents, minPrice)))
    }

    return (
        <>
            <div className="shop-tabs" aria-label="Produktkategorien">
                {catalogCategories.map((item) => (
                    <button key={item.value} className="chip" type="button"
                        aria-pressed={category === item.value} onClick={() => setCategory(item.value)}>
                        {item.label}
                    </button>
                ))}
            </div>
            <div className="shop-toolbar">
                <p role="status">{visibleProducts.length} von {products.length} Produkten</p>
                <div className="flex items-center gap-5">
                    <button type="button" aria-expanded={filtersVisible} aria-controls="shop-filters"
                        onClick={() => setFiltersVisible(!filtersVisible)}>
                        Filter {filtersVisible ? "−" : "+"}
                    </button>
                    <label>
                        <span className="sr-only">Sortieren</span>
                        <select aria-label="Sortieren" value={sort} onChange={(event) => setSort(event.target.value as CatalogSort)}>
                            <option value="featured">Empfohlen</option>
                            <option value="price-asc">Preis: aufsteigend</option>
                            <option value="price-desc">Preis: absteigend</option>
                        </select>
                    </label>
                </div>
            </div>
            <div className="shop-layout" style={!filtersVisible ? { gridTemplateColumns: "minmax(0, 1fr)" } : undefined}>
                <aside id="shop-filters" className="shop-filters" aria-label="Produkte filtern" hidden={!filtersVisible}>
                    <fieldset className="filter-group">
                        <legend>Kategorie</legend>
                        {catalogCategories.map((item) => (
                            <label key={item.value} className="filter-option">
                                <input type="radio" name="category" value={item.value}
                                    checked={category === item.value} onChange={() => setCategory(item.value)} />
                                {item.label}
                            </label>
                        ))}
                    </fieldset>
                    <fieldset className="filter-group">
                        <legend>Preis</legend>
                        <div className="price-fields">
                            <PriceField id="min-price" label="Von (€)" value={minPrice} min={0} max={maxPrice}
                                onCommit={(value) => updatePrice("min", value)} />
                            <PriceField id="max-price" label="Bis (€)" value={maxPrice} min={minPrice} max={catalogPriceLimit}
                                onCommit={(value) => updatePrice("max", value)} />
                        </div>
                        <label htmlFor="min-price-slider">Mindestpreis: {formatPrice(minPrice)}</label>
                        <input id="min-price-slider" className="price-slider" type="range"
                            min={0} max={catalogPriceLimit} step={1} value={minPrice}
                            aria-valuetext={formatPrice(minPrice)}
                            onChange={(event) => updatePrice("min", event.target.valueAsNumber)} />
                        <label htmlFor="max-price-slider">Höchstpreis: {formatPrice(maxPrice)}</label>
                        <input id="max-price-slider" className="price-slider" type="range"
                            min={0} max={catalogPriceLimit} step={1} value={maxPrice}
                            aria-valuetext={formatPrice(maxPrice)}
                            onChange={(event) => updatePrice("max", event.target.valueAsNumber)} />
                    </fieldset>
                    {filtered && <button className="text-sm underline" type="button" onClick={resetFilters}>Filter zurücksetzen</button>}
                </aside>
                <section className="shop-results" aria-label="Produkte">
                    {visibleProducts.length === 0 ? (
                        <div className="empty-state">
                            <p className="eyebrow">Noch nicht das Richtige?</p>
                            <h2>Keine Treffer.</h2>
                            <p>In dieser Kategorie und Preisspanne gibt es aktuell keine Produkte.</p>
                            <button className="button" type="button" onClick={resetFilters}>Alle Produkte anzeigen</button>
                        </div>
                    ) : (
                        <div className="product-grid">
                            {visibleProducts.map((product, index) => (
                                <Fragment key={product.id}>
                                    <Card productId={product.id} name={product.name} price={formatPrice(product.priceInCents)}
                                        image={product.image} subtitle={product.category === "shop" ? "Sneaker" : "Studio Motion"} />
                                    {!filtered && sort === "featured" && index === 5 && (
                                        <Link className="shop-promo" href="/collections#studio-motion">
                                            <Image src="/products/editorial/studio-detail.jpg" alt="Studio Motion im Detail"
                                                fill sizes="(max-width: 600px) 100vw, 40vw" className="object-cover" />
                                            <div><span className="eyebrow">STUDIO / 01</span><h2>DEIN TEMPO.<br />DEIN LOOK.</h2><span>Studio Motion entdecken ↗</span></div>
                                        </Link>
                                    )}
                                </Fragment>
                            ))}
                        </div>
                    )}
                    {visibleProducts.length > 0 && <p className="muted mt-10 text-center text-sm">Alle {visibleProducts.length} passenden Produkte angezeigt.</p>}
                </section>
            </div>
        </>
    )
}
