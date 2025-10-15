import Image from "next/image";
import Link from "next/link";

export default function Header() {
    return (
        <header className="fixed top-0 w-full bg-linear-to-r via-[var(--primary)] from-[var(--secondary)] to-[var(--tertiary)] flex justify-between items-center shadow-xl p-2 z-50">
            <Link href="/" className="pl-6 z-100">
                <Image src="/logo.png" alt="Logo" width={50} height={50} />
            </Link>
            <div className="flex gap-4">
                <Link href="/ads">
                    <button className="hover:bg-[var(--tertiary)] text-white border-1 px-4 py-2 rounded-lg transition-colors">
                        Rechercher
                    </button>
                </Link>
                <Link href="/login" className="pr-4">
                    <button className="hover:bg-[var(--secondary)] text-white border-1 px-4 py-2 rounded-lg transition-colors">
                        Se connecter
                    </button>
                </Link>
            </div>
        </header>
    );
}