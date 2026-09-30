import Navbar from "../../../components/Navbar"

const CancelPage = () => {
    return (
        <div>
            <Navbar />
            <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 px-4 py-16 text-center">
                <h1 className="text-3xl font-bold">Bezahlung abgebrochen</h1>
                <p>Keine Sorge – es wurde nichts berechnet. Dein Warenkorb ist noch da.</p>
                <a href="/cart" className="text-white bg-black hover:bg-gray-800 px-4 py-2 rounded-4xl">
                    Zurück zum Warenkorb
                </a>
            </div>
        </div>
    )
}

export default CancelPage
