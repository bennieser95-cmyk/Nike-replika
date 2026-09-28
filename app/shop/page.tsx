import Navbar from '../../components/Navbar'
import Card from '../../components/Card'
import { formatPrice, getProductsByCategory } from '../../lib/products'

const products = getProductsByCategory("shop")

const Shop = () => {
    return (
        <div>
            <Navbar />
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

export default Shop
