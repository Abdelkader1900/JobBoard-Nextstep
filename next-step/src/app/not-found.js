'use client';

import { useRouter } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faExclamationTriangle, faArrowLeft, faHome } from '@fortawesome/free-solid-svg-icons';
import Footer from '@/components/Layout/Footer';

export default function NotFound() {
    const router = useRouter();

    return (
        <>
            <div className="bg-[url('/notfound-bg.jpeg')] bg-cover bg-fixed bg-center bg-opacity-10 min-h-[90vh] py-12 px-8 md:px-12 flex items-center">
                <div className="max-w-2xl mx-auto w-full">
                    <div className="bg-white rounded-lg shadow-xl p-8 md:p-12">
                        <div className="flex justify-center mb-6">
                            <div className="bg-gradient-to-r from-[var(--secondary)] to-[var(--tertiary)] p-6 rounded-full">
                                <FontAwesomeIcon 
                                    icon={faExclamationTriangle} 
                                    className="text-white text-5xl"
                                />
                            </div>
                        </div>

                        <h2 className="bg-gradient-to-r from-[var(--tertiary)] to-[var(--secondary)] to-30% bg-clip-text text-transparent text-3xl font-bold text-center mb-4">
                            Oups ! Page non trouvée
                        </h2>

                        <p className="text-gray-600 text-center text-lg mb-8">
                            Désolé, la page que vous recherchez n'existe pas ou a été déplacée. Retournez à l'accueil ou explorez nos offres d'emploi.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <button 
                                onClick={() => router.back()}
                                className="flex items-center justify-center gap-2 bg-[var(--secondary)] hover:bg-[var(--secondary)]/80 text-white font-semibold py-3 px-6 rounded-lg"
                            >
                                <FontAwesomeIcon icon={faArrowLeft} />
                                Retour
                            </button>
                            <button 
                                onClick={() => router.push('/')}
                                className="flex items-center justify-center gap-2 bg-[var(--tertiary)] hover:bg-[var(--tertiary)]/80 text-white font-semibold py-3 px-6 rounded-lg"
                            >
                                <FontAwesomeIcon icon={faHome} />
                                Accueil
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <Footer />
        </>
    );
}