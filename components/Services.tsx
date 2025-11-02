import React from 'react';
import VenueCard from './Testimonials';
import { Venue } from '../../App';

interface FeaturedMandapsProps {
  onVenueSelect: (venue: Venue) => void;
  venues: Venue[];
}

const FeaturedMandaps: React.FC<FeaturedMandapsProps> = ({ onVenueSelect, venues }) => {
  const featuredMandaps = venues.filter(v => v.isTrending);

  return (
    <section id="featured" className="py-8" data-aos="fade-up">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Featured Mandaps</h2>
          <a href="#popular" className="bg-primary text-white px-4 py-2 rounded-md text-sm font-semibold hover:bg-opacity-90 transition-colors">View All</a>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredMandaps.map((venue) => (
            <VenueCard key={venue.id} venue={venue} onSelect={onVenueSelect} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedMandaps;