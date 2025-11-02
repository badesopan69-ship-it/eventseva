import React, { useState } from 'react';

interface SearchSectionProps {
  onSearch: (query: string) => void;
}

const SearchSection: React.FC<SearchSectionProps> = ({ onSearch }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <section id="search" className="py-16 md:py-20 bg-gray-50 dark:bg-gray-900" data-aos="fade-up">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-5xl lg:text-6xl">Your Perfect Event Starts Here</h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-gray-600 dark:text-gray-400">Find and book top-rated venues and services for your wedding, birthday, or corporate event.</p>
        <div className="mt-8 max-w-xl mx-auto">
            <form onSubmit={handleSubmit} className="relative">
                <input 
                    type="text" 
                    placeholder="Search venues, services, locations..." 
                    className="w-full text-base pl-6 pr-28 sm:pr-32 py-4 border border-gray-300 rounded-full focus:ring-2 focus:ring-primary focus:border-primary dark:bg-gray-800 dark:border-gray-600 dark:text-white dark:placeholder-gray-400"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    aria-label="Search for venues"
                />
                <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 bg-gray-800 text-white px-5 sm:px-8 py-2.5 rounded-full font-semibold hover:bg-gray-700 dark:bg-primary dark:hover:bg-opacity-90 transition-colors">
                    Search
                </button>
            </form>
        </div>
      </div>
    </section>
  );
};

export default SearchSection;
