import React from 'react';
import VenueCard from './Testimonials';
import { Venue } from '../../App';

interface PopularVenuesProps {
  onVenueSelect: (venue: Venue) => void;
  venues: Venue[];
}

const PopularVenues: React.FC<PopularVenuesProps> = ({ onVenueSelect, venues }) => {
  const popularVenues = venues.filter(v => !v.isTrending);

  return (
    <section id="popular" className="py-8 bg-gray-50 dark:bg-gray-900" data-aos="fade-up">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Popular Venues</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {popularVenues.map((venue) => (
            <VenueCard key={venue.id} venue={venue} onSelect={onVenueSelect} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default PopularVenues;