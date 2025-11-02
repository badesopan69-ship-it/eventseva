

import React, { useState, useEffect } from 'react';
import { Venue } from '../../App';

// FIX: Explicitly typed StarIcon as a React.FC to correctly handle the `key` prop, which is required by React when rendering lists. This resolves a TypeScript error about the `key` prop not being part of the component's expected props.
const StarIcon: React.FC<{ filled: boolean }> = ({ filled }) => (
  <svg className={`w-4 h-4 ${filled ? 'text-yellow-400' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20">
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.366 2.446a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.366-2.446a1 1 0 00-1.175 0l-3.366 2.446c-.784.57-1.838-.197-1.539-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.07 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69L9.049 2.927z" />
  </svg>
);

const Rating = ({ rating }: { rating: number }) => {
  return (
    <div className="flex items-center">
      {[...Array(5)].map((_, i) => (
        <StarIcon key={i} filled={i < Math.floor(rating)} />
      ))}
    </div>
  );
};

interface VenueCardProps {
  venue: Venue;
  onSelect: (venue: Venue) => void;
}

const VenueCard: React.FC<VenueCardProps> = ({ venue, onSelect }) => {
    const [isImageLoading, setIsImageLoading] = useState<boolean>(true);
    const imageUrl = venue.images?.[0];
  
    useEffect(() => {
      // Reset loading state when venue changes.
      setIsImageLoading(true);
    }, [venue.id]);
  
    return (
      <div 
          className="border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm overflow-hidden cursor-pointer hover:shadow-md dark:hover:shadow-lg dark:hover:shadow-primary/10 transition-shadow"
          onClick={() => onSelect(venue)}
          data-aos="fade-up"
      >
          <div className="relative aspect-video bg-gray-100">
              {venue.isTrending && (
                  <span className="absolute top-2 left-2 bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full z-10">TRENDING</span>
              )}
              
              {!imageUrl ? (
                <div className={`absolute inset-0 flex items-center justify-center ${venue.bgColor}`}>
                    <span className="text-gray-600 text-sm animate-pulse">Generating image...</span>
                </div>
              ) : (
                <>
                  {isImageLoading && (
                      <div className={`absolute inset-0 flex items-center justify-center ${venue.bgColor}`}>
                          <span className="text-gray-600 text-sm animate-pulse">Loading...</span>
                      </div>
                  )}
                  <img 
                      src={imageUrl} 
                      alt={venue.name} 
                      className={`w-full h-full object-cover transition-opacity duration-300 ${isImageLoading ? 'opacity-0' : 'opacity-100'}`}
                      loading="lazy"
                      onLoad={() => setIsImageLoading(false)}
                      onError={() => {
                          console.error(`Failed to load image for ${venue.name}`);
                          setIsImageLoading(false); // Stop showing loader on error
                      }}
                  />
                </>
              )}
          </div>
          <div className="p-4 bg-white dark:bg-gray-800">
              <h4 className="font-bold text-lg text-gray-800 dark:text-gray-100">{venue.name}</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">{venue.type}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{venue.location}</p>
              <div className="flex items-center mt-2 space-x-2">
                  <Rating rating={venue.rating} />
                  <span className="text-xs text-gray-600 dark:text-gray-400">({venue.reviews} Reviews)</span>
              </div>
              <button className="w-full mt-4 bg-gray-800 text-white py-2 rounded-md font-semibold hover:bg-gray-700 dark:bg-secondary dark:hover:bg-gray-600 transition-colors">
                  Book Here
              </button>
          </div>
      </div>
    );
  };
  
  export default VenueCard;