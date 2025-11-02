import React from 'react';

export const PHONE_NUMBER = "+918767244752";
export const WHATSAPP_LINK = `https://wa.me/${PHONE_NUMBER.replace('+', '')}`;
export const PHONE_LINK = `tel:${PHONE_NUMBER}`;

export type NavView = 'home' | 'ph';

export const NAV_LINKS: { name: string; view: NavView }[] = [
  { name: 'Home', view: 'home' },
  { name: 'PH', view: 'ph' },
];


export const INITIAL_VENUES = [
  { id: 1, name: 'Royal Palace 1', type: 'Royal Palace Marriage', location: 'xyz nagar, pune', rating: 4.5, reviews: 123, isTrending: true, bgColor: 'bg-orange-100', imageText: 'Royal Palace 1', images: ['https://placehold.co/800x600/f97316/white?text=Royal+Palace+1', 'https://placehold.co/800x600/fb923c/white?text=Hall', 'https://placehold.co/800x600/fdba74/white?text=Decor', 'https://placehold.co/800x600/fed7aa/white?text=Garden'], whatsappNumber: PHONE_NUMBER, callNumber: PHONE_NUMBER },
  { id: 2, name: 'Divine Hall', type: 'Shree Ceremony Hall', location: 'xyz nagar, pune', rating: 4.8, reviews: 98, isTrending: true, bgColor: 'bg-blue-100', imageText: 'Divine Hall', images: ['https://placehold.co/800x600/3b82f6/white?text=Divine+Hall', 'https://placehold.co/800x600/60a5fa/white?text=Seating', 'https://placehold.co/800x600/93c5fd/white?text=Entrance'], whatsappNumber: PHONE_NUMBER, callNumber: PHONE_NUMBER },
  { id: 3, name: 'Crystal Palace 1', type: 'Crystal Palace Hall', location: 'xyz nagar, pune', rating: 4.2, reviews: 210, isTrending: true, bgColor: 'bg-purple-100', imageText: 'Crystal Palace 1', images: ['https://placehold.co/800x600/8b5cf6/white?text=Crystal+Palace', 'https://placehold.co/800x600/a78bfa/white?text=Stage', 'https://placehold.co/800x600/c4b5fd/white?text=Dining'], whatsappNumber: PHONE_NUMBER, callNumber: PHONE_NUMBER },
  { id: 4, name: 'Ganesh Hall', type: 'Shree Ganesh Wedding Hall', location: 'xyz nagar, pune', rating: 4.9, reviews: 301, isTrending: false, bgColor: 'bg-yellow-100', imageText: 'Ganesh Hall', images: ['https://placehold.co/800x600/facc15/white?text=Ganesh+Hall', 'https://placehold.co/800x600/fde047/white?text=Pooja+Area', 'https://placehold.co/800x600/fef08a/white?text=Garden'], whatsappNumber: PHONE_NUMBER, callNumber: PHONE_NUMBER },
  { id: 5, name: 'Divine Hall 2', type: 'Shree Ceremony Hall', location: 'xyz nagar, pune', rating: 4.7, reviews: 150, isTrending: false, bgColor: 'bg-sky-100', imageText: 'Divine Hall 2', images: ['https://placehold.co/800x600/0ea5e9/white?text=Divine+Hall+2', 'https://placehold.co/800x600/38bdf8/white?text=Main+Hall', 'https://placehold.co/800x600/7dd3fc/white?text=Lawn'], whatsappNumber: PHONE_NUMBER, callNumber: PHONE_NUMBER },
  { id: 6, name: 'Golden Gate', type: 'Golden Gate Marriage', location: 'xyz nagar, pune', rating: 4.6, reviews: 188, isTrending: false, bgColor: 'bg-amber-100', imageText: 'Golden Gate', images: ['https://placehold.co/800x600/f59e0b/white?text=Golden+Gate', 'https://placehold.co/800x600/fbbf24/white?text=Banquet', 'https://placehold.co/800x600/fcd34d/white?text=Exterior'], whatsappNumber: PHONE_NUMBER, callNumber: PHONE_NUMBER },
  { id: 7, name: 'Sacred Venue', type: 'Sacred Ceremony Venue', location: 'xyz nagar, pune', rating: 4.4, reviews: 75, isTrending: false, bgColor: 'bg-lime-100', imageText: 'Sacred Venue', images: ['https://placehold.co/800x600/84cc16/white?text=Sacred+Venue', 'https://placehold.co/800x600/a3e635/white?text=Mandap', 'https://placehold.co/800x600/bef264/white?text=Ceremony'], whatsappNumber: PHONE_NUMBER, callNumber: PHONE_NUMBER },
  { id: 8, name: 'Paradise Mandap', type: 'Paradise Wedding Marriage', location: 'xyz nagar, pune', rating: 4.8, reviews: 250, isTrending: false, bgColor: 'bg-teal-100', imageText: 'Paradise Mandap', images: ['https://placehold.co/800x600/14b8a6/white?text=Paradise+Mandap', 'https://placehold.co/800x600/2dd4bf/white?text=Setup', 'https://placehold.co/800x600/5eead4/white?text=Decoration'], whatsappNumber: PHONE_NUMBER, callNumber: PHONE_NUMBER },
  { id: 9, name: 'Luxury Hall', type: 'Luxury Dream Hall', location: 'xyz nagar, pune', rating: 5.0, reviews: 55, isTrending: false, bgColor: 'bg-indigo-100', imageText: 'Luxury Hall', images: ['https://placehold.co/800x600/6366f1/white?text=Luxury+Hall', 'https://placehold.co/800x600/818cf8/white?text=Interior', 'https://placehold.co/800x600/a5b4fc/white?text=Lounge'], whatsappNumber: PHONE_NUMBER, callNumber: PHONE_NUMBER },
];

export type SocialLinks = {
    facebook: string;
    instagram: string;
    twitter: string;
    linkedin: string;
};

export const INITIAL_SOCIAL_LINKS: SocialLinks = {
    facebook: '#',
    instagram: '#',
    twitter: '#',
    linkedin: '#',
};