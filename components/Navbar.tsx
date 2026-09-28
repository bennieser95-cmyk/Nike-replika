import { Roboto } from "next/font/google";

const roboto = Roboto({ weight: "700", subsets: ["latin"] });

const Navbar = () => {
    return (
        <>
            <nav className="fixed top-0 left-0 w-full h-16 z-50 bg-white text-2xl flex items-center">
                <div className={`flex gap-1.5 justify-center items-center font-bold w-full ${roboto.className}`}>
                    <a href="/">Home</a>
                    <a href="/shop">Shop</a>
                    <a href="/explore">Explore</a>
                    <a href="/collections">Collections</a>

                </div>
            </nav>
            <div className="h-16" />
        </>
    )
}

export default Navbar