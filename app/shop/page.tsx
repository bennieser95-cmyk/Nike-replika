import Navbar from '../../components/Navbar'
import Card from '../../components/Card'

type Product = {
    id: number
    name: string
    price: string
    image: string
}

const products: Product[] = [
    { id: 1, name: "Nike Air Liquid Max", price: "219,99 €", image: "/products/shoes/1.jpg" },
    { id: 2, name: "Nike Air Max Plus", price: "189,99 €", image: "/products/shoes/2.jpg" },
    { id: 3, name: "Air Jordan 1 Low", price: "129,99 €", image: "/products/shoes/3.jpg" },
    { id: 4, name: "Air Jordan 4 Retro", price: "209,99 €", image: "/products/shoes/4.jpg" },
    { id: 5, name: "Nike Vomero Premium", price: "229,99 €", image: "/products/shoes/5.jpg" },
    { id: 6, name: "Nike Mind 002", price: "139,99 €", image: "/products/shoes/6.jpg" },
    { id: 7, name: "Nike Air Max 90", price: "159,99 €", image: "/products/shoes/7.jpg" },


]

const Shop = () => {
    return (
        <div>
            <Navbar />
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

export default Shop