import Navbar from '../../components/Navbar'
import Card from '../../components/Card'

type Product = {
    id: number
    name: string
    price: string
    image: string
}

const products: Product[] = [
    { id: 1, name: "Studio Motion Sweatshirt", price: "69,99 €", image: "/products/Studio Motion/1.jpg" },
    { id: 2, name: "Studio Motion Hoodie", price: "75,00 €", image: "/products/Studio Motion/2.jpg" },
    { id: 3, name: "Studio Motion Shorts", price: "49,99 €", image: "/products/Studio Motion/3.jpg" },
    { id: 4, name: "Studio Motion Zipper", price: "64,99 €", image: "/products/Studio Motion/4.jpg" },
    { id: 5, name: "Studio Motion Hose", price: "59,99 €", image: "/products/Studio Motion/5.jpg" },
    { id: 6, name: "Studio Motion Sport", price: "64,99 €", image: "/products/Studio Motion/6.jpg" },
]

const Collections = () => {
    return (
        <div>
            <Navbar />
            <h1 className="text-3xl font-bold mb-5">Studio Motion</h1>
            <div className="flex flex-wrap gap-5">
                {products.map((product) => (
                    <Card
                        key={product.id}
                        name={product.name}
                        price={product.price}
                        image={product.image}
                    />
                ))}
            </div>
        </div>
    )
}

export default Collections