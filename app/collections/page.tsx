import Navbar from '../../components/Navbar'
import Card from '../../components/Card'
import { formatPrice, getProductsByCategory } from '../../lib/products'

const products = getProductsByCategory("collections")

const Collections = () => {
    return (
        <div>
            <Navbar />
            <h1 className="text-3xl font-bold mb-5">Studio Motion</h1>
            <div className="flex flex-wrap gap-5">
                {products.map((product) => (
                    <Card
                        key={product.id}
                        productId={product.id}
                        name={product.name}
                        price={formatPrice(product.priceInCents)}
                        image={product.image}
                    />
                ))}
            </div>
        </div>
    )
}

export default Collections
