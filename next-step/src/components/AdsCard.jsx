'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBriefcase, faTag, faChevronRight } from '@fortawesome/free-solid-svg-icons';

export default function AdsCard({ job, onClick, isSelected }) {
  return (
    <div 
      onClick={onClick}
      className={`flex-shrink-0 snap-center max-h-60 max-w-70 sm:max-w-xs cursor-pointer transition-all duration-300 relative z-10 ${ isSelected ? 'scale-105' : 'hover:scale-105'}`}
    >
      <div className={`bg-conic from-[var(--secondary)]/80 from-15% via-[var(--tertiary)]/80 via-65% to-[var(--secondary)]/80 to-90% rounded-lg p-[3px] h-full ${ isSelected ? 'ring-3 ring-[var(--tertiary)]' : ''}`}>
        <div className='bg-white border border-transparent rounded-lg h-full flex flex-col'>
          <div className='p-4 bg-gradient-to-r from-[var(--secondary)]/15 via-[var(--tertiary)]/15 to-[var(--secondary)]/15'>
            <h2 className="bg-gradient-to-r from-[var(--tertiary)] to-[var(--secondary)] to-60% bg-clip-text text-transparent text-xl font-bold mb-3">
              {job.title}
            </h2>
            
            <div className="flex flex-wrap gap-2 mb-4">
              <div className="bg-[var(--tertiary)] text-white px-2 py-1 rounded-full text-xs flex items-center">
                <FontAwesomeIcon icon={faBriefcase} className="mr-1" /> {job.contract_type}
              </div>
              <div className="bg-[var(--secondary)] text-white px-2 py-1 rounded-full text-xs flex items-center">
                <FontAwesomeIcon icon={faTag} className="mr-1" /> {job.category_name}
              </div>
            </div>
            
            <p className="text-[var(--tertiary)] line-clamp-2">
              {job.description}
            </p>

            <div className='flex justify-center border-t border-gray-300 mt-4 pt-4'>
              <button className="bg-[var(--tertiary)] hover:bg-[var(--secondary)] text-white py-2 px-4 rounded-lg flex items-center gap-2 transition-colors">
                Plus d'informations
                <FontAwesomeIcon icon={faChevronRight} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}