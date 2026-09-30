"use client"
import { Roboto } from "next/font/google";
import { useCart } from "./CartProvider";

const roboto = Roboto({ weight: "700", subsets: ["latin"] });

const Navbar = () => {
    const { totalQuantity } = useCart()

    return (
        <>
            <nav className="fixed top-0 left-0 w-full h-16 z-50 bg-white text-2xl flex items-center">
                <div className={`flex gap-1.5 justify-center items-center font-bold w-full ${roboto.className}`}>
                    <a href="/">Home</a>
                    <a href="/shop">Shop</a>
                    <a href="/explore">Explore</a>
                    <a href="/collections">Collections</a>

                </div>
                <a
                    href="/cart"
                    aria-label={`Warenkorb (${totalQuantity} Artikel)`}
                    className="absolute right-6 top-1/2 -translate-y-1/2 p-1 hover:opacity-70"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
                        <path d="M6 7h12l-1 13H7L6 7z" />
                        <path d="M9 7V5a3 3 0 0 1 6 0v2" />
                    </svg>
                    {totalQuantity > 0 && (
                        <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-black text-white text-xs font-bold flex items-center justify-center">
                            {totalQuantity}
                        </span>
                    )}
                </a>
            </nav>
            <div className="h-16" />
        </>
    )
}

export default Navbar
