'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBriefcase, faTag, faChevronDown, faPaperPlane } from '@fortawesome/free-solid-svg-icons';

export default function AdsCard({ ad, onClick, isSelected, onApply }) {
  return (
    <div 
      onClick={onClick}
      className={`flex-shrink-0 snap-center h-full max-w-70 sm:max-w-xs cursor-pointer transition-all duration-300 relative z-10 ${ isSelected ? 'scale-105' : 'hover:scale-105'}`}
    >
      <div className={`bg-conic from-[var(--secondary)]/80 from-15% via-[var(--tertiary)]/80 via-65% to-[var(--secondary)]/80 to-90% rounded-lg p-[3px] h-full ${ isSelected ? 'ring-3 ring-[var(--tertiary)]' : ''}`}>
        <div className='bg-white border border-transparent rounded-lg h-full flex flex-col'>
          <div className='h-full p-4 bg-gradient-to-r from-[var(--secondary)]/15 via-[var(--tertiary)]/15 to-[var(--secondary)]/15'>
            <h2 className="bg-gradient-to-r from-[var(--tertiary)] to-[var(--secondary)] to-60% bg-clip-text text-transparent text-xl font-bold mb-3">
              {ad.title}
            </h2>
            
            <div className="flex flex-wrap gap-2 mb-4">
              <div className="bg-[var(--tertiary)] text-white px-2 py-1 rounded-full text-xs flex items-center">
                <FontAwesomeIcon icon={faBriefcase} className="mr-1" /> {ad.contract_type}
              </div>
              <div className="bg-[var(--secondary)] text-white px-2 py-1 rounded-full text-xs flex items-center">
                <FontAwesomeIcon icon={faTag} className="mr-1" /> {ad.category}
              </div>
            </div>
            
            <p className="text-[var(--tertiary)] line-clamp-2">
              {ad.description}
            </p>

            <div className='flex justify-between space-x-2 border-t border-gray-300 mt-4 pt-4'>
              <button className="bg-[var(--tertiary)] hover:bg-[var(--tertiary)]/70 text-white text-sm p-2 rounded-lg flex items-center gap-2">
                Plus d'informations
                <FontAwesomeIcon icon={faChevronDown} className={`transition-transform duration-500 ${isSelected ? 'rotate-180' : ''}`} />
              </button>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onApply(ad);
                }}
                className="bg-[var(--secondary)] hover:bg-[var(--secondary)]/70 text-white text-sm p-2 rounded-lg flex items-center gap-2"
              >
                Postuler
                <FontAwesomeIcon icon={faPaperPlane} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}