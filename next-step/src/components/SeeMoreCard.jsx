'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/free-solid-svg-icons';

export default function SeeMoreCard({ onClick }) {
    return (
        <div 
        onClick={onClick}
        className="flex-shrink-0 snap-center max-h-60 max-w-70 sm:max-w-xs cursor-pointer transition-all duration-300 relative z-10 hover:scale-105"
        >
            <div className="bg-conic from-[var(--secondary)]/80 from-15% via-[var(--tertiary)]/80 via-65% to-[var(--secondary)]/80 to-90% rounded-lg p-[3px] h-full">
                <div className='bg-white border border-transparent rounded-lg h-full'>
                    <div className='p-4 bg-gradient-to-r from-[var(--secondary)]/15 via-[var(--tertiary)]/15 to-[var(--secondary)]/15 flex flex-col items-center justify-center'>
                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[var(--tertiary)] to-[var(--secondary)] flex items-center justify-center mb-3">
                        <FontAwesomeIcon icon={faPlus} className="text-white text-2xl" />
                        </div>
                        
                        <h2 className="bg-gradient-to-r from-[var(--tertiary)] to-[var(--secondary)] to-60% bg-clip-text text-transparent text-xl font-bold mb-3 text-center">
                        Afficher plus d'annonces
                        </h2>
                        
                        <p className="text-[var(--tertiary)] mb-3 text-center text-sm">
                        Découvrez toutes nos offres d'emploi disponibles
                        </p>

                        <div className='flex justify-center border-t border-gray-300 pt-4 w-full'>
                        <button className="bg-[var(--tertiary)] hover:bg-[var(--secondary)] text-white py-2 px-4 rounded-lg transition-colors">
                            Voir toutes les offres
                        </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}