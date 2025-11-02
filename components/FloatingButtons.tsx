import React, { useState, useEffect } from 'react';
import { PHONE_LINK, WHATSAPP_LINK } from '../constants';
import { Venue } from '../../App';

// FIX: Explicitly typed StarIcon as a React.FC to correctly handle the `key` prop, which is required by React when rendering lists. This resolves a TypeScript error about the `key` prop not being part of the component's expected props.
const StarIcon: React.FC<{ filled: boolean }> = ({ filled }) => (
    <svg className={`w-5 h-5 ${filled ? 'text-yellow-400' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20">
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
  
interface VenueDetailProps {
    venue: Venue;
    onGoBack: () => void;
}

const VenueDetailPage: React.FC<VenueDetailProps> = ({ venue, onGoBack }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [touchStartX, setTouchStartX] = useState(0);
    const [touchEndX, setTouchEndX] = useState(0);
    
    const hasImages = venue.images && venue.images.length > 0;
    const images = venue.images || [];

    useEffect(() => {
        // When venue changes, reset the index
        setCurrentIndex(0);
    }, [venue.id]);

    useEffect(() => {
        const schema = {
            "@context": "https://schema.org",
            "@type": "Event",
            "name": `Booking for ${venue.name}`,
            "description": `Book ${venue.name} for your special event. A ${venue.type} located in ${venue.location}.`,
            "startDate": "2025-12-15T19:00", // Placeholder date for future event availability
            "location": {
                "@type": "Place",
                "name": venue.name,
                "address": {
                    "@type": "PostalAddress",
                    "addressLocality": venue.location,
                    "addressCountry": "IN"
                }
            },
            "image": venue.images,
            "offers": {
                "@type": "Offer",
                "url": window.location.href, // Use current page URL for booking
                "price": "25000", // Placeholder price as data is not available
                "priceCurrency": "INR",
                "availability": "https://schema.org/InStock",
                "validFrom": new Date().toISOString().split('T')[0]
            },
            "organizer": {
                "@type": "Organization",
                "name": "Event Seva",
                "url": "https://tujhawebsite.com/"
            },
            "aggregateRating": {
                "@type": "AggregateRating",
                "ratingValue": venue.rating,
                "reviewCount": venue.reviews
            }
        };

        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.id = 'event-schema-script';
        script.innerHTML = JSON.stringify(schema);

        document.head.appendChild(script);

        // Cleanup: remove the script when the component unmounts or the venue changes
        return () => {
            const existingScript = document.getElementById('event-schema-script');
            if (existingScript) {
                document.head.removeChild(existingScript);
            }
        };
    }, [venue]); // Re-run effect if venue changes

    const goToPrevious = () => {
        const isFirstSlide = currentIndex === 0;
        const newIndex = isFirstSlide ? images.length - 1 : currentIndex - 1;
        setCurrentIndex(newIndex);
    };

    const goToNext = () => {
        const isLastSlide = currentIndex === images.length - 1;
        const newIndex = isLastSlide ? 0 : currentIndex + 1;
        setCurrentIndex(newIndex);
    };
    
    const handleTouchStart = (e: React.TouchEvent) => {
        setTouchStartX(e.targetTouches[0].clientX);
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        setTouchEndX(e.targetTouches[0].clientX);
    };

    const handleTouchEnd = () => {
        if (touchStartX - touchEndX > 50) {
            // Swiped left
            goToNext();
        }

        if (touchEndX - touchStartX > 50) {
            // Swiped right
            goToPrevious();
        }
    };

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <button onClick={onGoBack} className="text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white mb-6">
                &lt; Go Back
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                    {hasImages ? (
                        <div className="relative aspect-video rounded-lg shadow-lg overflow-hidden group">
                            <div 
                                className="flex transition-transform duration-500 ease-in-out h-full"
                                style={{ transform: `translateX(-${currentIndex * 100}%)` }}
                                onTouchStart={handleTouchStart}
                                onTouchMove={handleTouchMove}
                                onTouchEnd={handleTouchEnd}
                            >
                                {images.map((img, index) => (
                                    <div key={index} className="w-full h-full flex-shrink-0">
                                        <img 
                                            src={img} 
                                            alt={`${venue.name} image ${index + 1}`} 
                                            className="w-full h-full object-cover"
                                            loading="lazy"
                                        />
                                    </div>
                                ))}
                            </div>

                            {/* Left Arrow */}
                            <button onClick={goToPrevious} className="absolute top-1/2 left-2 -translate-y-1/2 bg-black bg-opacity-30 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100 focus:outline-none" aria-label="Previous image">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                            </button>

                            {/* Right Arrow */}
                            <button onClick={goToNext} className="absolute top-1/2 right-2 -translate-y-1/2 bg-black bg-opacity-30 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100 focus:outline-none" aria-label="Next image">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                            </button>
                            
                            {/* Dot Indicators */}
                            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
                                {images.map((_, index) => (
                                    <button 
                                        key={index} 
                                        onClick={() => setCurrentIndex(index)}
                                        className={`w-3 h-3 rounded-full transition-colors ${currentIndex === index ? 'bg-white' : 'bg-white/50 hover:bg-white/75'}`}
                                        aria-label={`Go to image ${index + 1}`}
                                    ></button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className={`relative aspect-video flex items-center justify-center rounded-lg shadow-lg ${venue.bgColor}`}>
                             <span className="text-gray-600 animate-pulse">Generating image...</span>
                        </div>
                    )}
                </div>
                <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">In {venue.location}</p>
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-gray-100 mt-1">{venue.name}</h1>
                    <p className="text-lg text-gray-600 dark:text-gray-300 mt-2">by {venue.type} All Pune Kolhapur Zip Order</p>
                    <div className="flex items-center space-x-2 my-4">
                        <Rating rating={venue.rating} />
                        <span className="text-sm font-semibold">{venue.rating.toFixed(1)}</span>
                        <span className="text-sm text-gray-500 dark:text-gray-400">({venue.reviews} Reviews)</span>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300">4 beautiful ac rooms hall parking lift all roomes.</p>

                    <div className="mt-8 flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3">
                        <button className="flex-1 bg-danger text-white py-3 rounded-md font-bold text-lg hover:bg-opacity-90">Book Here</button>
                        <a 
                            href={venue.whatsappNumber ? `https://wa.me/${venue.whatsappNumber.replace(/\D/g, '')}` : WHATSAPP_LINK}
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="flex-1 text-center bg-primary text-white py-3 rounded-md font-bold text-lg hover:bg-opacity-90">
                            WhatsApp
                        </a>
                        <a 
                            href={venue.callNumber ? `tel:${venue.callNumber}` : PHONE_LINK}
                            className="flex-1 text-center bg-blue-500 text-white py-3 rounded-md font-bold text-lg hover:bg-blue-600">
                            Call Here
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VenueDetailPage;
