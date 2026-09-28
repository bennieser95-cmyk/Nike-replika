"use client"
type CardProps = {
    name: string
    subtitle?: string
    status?: string
    price: string
    image: string
    onAddToCart?: () => void
}

const Card = ({ name, subtitle, status, price, image, onAddToCart }: CardProps) => {
    const handleAddToCart = () => {
        if (onAddToCart) {
            onAddToCart()
        } else {
            console.log(`Added ${name} to cart`)
        }
    }

    return (
        <div onClick={handleAddToCart} className="w-64 cursor-pointer">
            <div className="w-full aspect-square bg-gray-100 rounded-xl overflow-hidden">
                <img
                    src={image}
                    alt={name}
                    className="w-full h-full object-contain"
                />
            </div>

            <div className="flex flex-col gap-0.5 pt-3">
                {status && <p className="text-sm font-semibold text-orange-600">{status}</p>}
                <h3 className="text-base font-semibold text-black">{name}</h3>
                {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
                <p className="text-sm text-black mt-1">{price}</p>
            </div>
        </div>
    )
}

export default Card