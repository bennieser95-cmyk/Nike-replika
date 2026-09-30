import type { Metadata } from "next"
import ShopCatalog from "../../components/ShopCatalog"
import { parseCatalogCategory } from "../../lib/catalog"

export const metadata: Metadata = {
    title: "Shop",
    description: "Sneaker und Studio Motion. Entdecke alle Produkte und finde deinen Look mit dem passenden Preisfilter.",
}

export default async function Shop({ searchParams }: PageProps<"/shop">) {
    const params = await searchParams
    const category = parseCatalogCategory(params.category)
    return (
        <main className="page-shell">
            <header className="page-heading md:flex md:items-center md:justify-between md:gap-10">
                <div><p className="eyebrow">DEIN NÄCHSTER MOVE</p><h1>SHOP ALL.</h1></div>
                <p className="md:max-w-xs">Sneaker und Studio Motion für deinen Alltag. Finde deinen eigenen Rhythmus. Und den Look, der mitgeht.</p>
            </header>
            <ShopCatalog key={category} initialCategory={category} />
        </main>
    )
}
