'use client';

import { useRouter } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBuilding, faBriefcase, faTag, faUsers } from '@fortawesome/free-solid-svg-icons';
import Footer from '@/components/Layout/Footer';

export default function AdminPanel() {
    const router = useRouter();

    return (
        <>
            <header className="bg-gradient-to-r from-[var(--tertiary)] to-[var(--secondary)] text-white py-12 px-8 md:px-12">
                <div className="max-w-6xl mx-auto">
                    <h1 className="text-4xl lg:text-6xl font-bold mb-2">Panel d'Administration</h1>
                    <p className="text-lg lg:text-xl">Gérez tous les éléments de votre plateforme Next-Step</p>
                </div>
            </header>

            <div className="bg-[url('/admin-bg.webp')] bg-cover bg-fixed bg-center bg-opacity-10 min-h-[60vh] py-12 px-8 md:px-12">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div
                        onClick={() => router.push('/admin/companies')}
                        className="cursor-pointer group transition-all duration-300 hover:scale-105"
                    >
                        <div className="bg-[var(--secondary)] rounded-lg p-[3px] h-full">
                            <div className="bg-white rounded-lg h-full flex flex-col p-6">
                                <div className="flex items-center justify-center mb-6">
                                    <div className="bg-[var(--secondary)] p-4 rounded-lg">
                                        <FontAwesomeIcon
                                            icon={faBuilding}
                                            className="text-white text-3xl"
                                        />
                                    </div>
                                </div>

                                <h2 className="text-2xl font-bold text-[var(--secondary)] mb-2 text-center">
                                    Entreprises
                                </h2>

                                <p className="text-center text-sm flex-grow">
                                    Gérer les entreprises partenaires
                                </p>

                                <div className="mt-4 pt-4 border-t border-gray-300">
                                    <button className="w-full bg-[var(--secondary)] hover:opacity-80 text-white font-semibold py-2 rounded-lg">
                                        Accéder
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div
                        onClick={() => router.push('/admin/ads')}
                        className="cursor-pointer group transition-all duration-300 hover:scale-105"
                    >
                        <div className="bg-[var(--tertiary)] rounded-lg p-[3px] h-full">
                            <div className="bg-white rounded-lg h-full flex flex-col p-6">
                                <div className="flex items-center justify-center mb-6">
                                    <div className="bg-[var(--tertiary)] p-4 rounded-lg">
                                        <FontAwesomeIcon 
                                            icon={faBriefcase} 
                                            className="text-white text-3xl"
                                        />
                                    </div>
                                </div>

                                <h2 className="text-2xl font-bold text-[var(--tertiary)] mb-2 text-center">
                                    Annonces
                                </h2>

                                <p className="text-center text-sm flex-grow">
                                    Gérer les offres d'emploi
                                </p>

                                <div className="mt-4 pt-4 border-t border-gray-300">
                                    <button className="w-full bg-[var(--tertiary)] hover:opacity-80 text-white font-semibold py-2 rounded-lg">
                                        Accéder
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div
                        onClick={() => router.push('/admin/categories')}
                        className="cursor-pointer group transition-all duration-300 hover:scale-105"
                    >
                        <div className="bg-[var(--secondary)] rounded-lg p-[3px] h-full">
                            <div className="bg-white rounded-lg h-full flex flex-col p-6">
                                <div className="flex items-center justify-center mb-6">
                                    <div className="bg-[var(--secondary)] p-4 rounded-lg">
                                        <FontAwesomeIcon 
                                            icon={faTag} 
                                            className="text-white text-3xl"
                                        />
                                    </div>
                                </div>

                                <h2 className="text-2xl font-bold text-[var(--secondary)] mb-2 text-center">
                                    Catégories
                                </h2>

                                <p className="text-center text-sm flex-grow">
                                    Gérer les catégories d'emploi
                                </p>

                                <div className="mt-4 pt-4 border-t border-gray-300">
                                    <button className="w-full bg-[var(--secondary)] hover:opacity-80 text-white font-semibold py-2 rounded-lg">
                                        Accéder
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div
                        onClick={() => router.push('/admin/users')}
                        className="cursor-pointer group transition-all duration-300 hover:scale-105"
                    >
                        <div className="bg-[var(--tertiary)] rounded-lg p-[3px] h-full">
                            <div className="bg-white rounded-lg h-full flex flex-col p-6">
                                <div className="flex items-center justify-center mb-6">
                                    <div className="bg-[var(--tertiary)] p-4 rounded-lg">
                                        <FontAwesomeIcon 
                                            icon={faUsers} 
                                            className="text-white text-3xl"
                                        />
                                    </div>
                                </div>

                                <h2 className="text-2xl font-bold text-[var(--tertiary)] mb-2 text-center">
                                    Utilisateurs
                                </h2>

                                <p className="text-center text-sm flex-grow">
                                    Gérer les utilisateurs
                                </p>

                                <div className="mt-4 pt-4 border-t border-gray-300">
                                    <button className="w-full bg-[var(--tertiary)] hover:opacity-80 text-white font-semibold py-2 rounded-lg">
                                        Accéder
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Footer />
        </>
    );
}