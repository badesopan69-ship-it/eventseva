
import React, { useState, useMemo, useEffect } from 'react';
import { Venue, ContactMessage } from '../../App';
import VenueFormModal from './VenueFormModal';
import ConfirmationModal from './ConfirmationModal';
import { SocialLinks } from '../constants';

interface AdminPanelProps {
    onLogout: () => void;
    venues: Venue[];
    onAddVenue: (venue: Omit<Venue, 'id'>) => void;
    onUpdateVenue: (venue: Venue) => void;
    onDeleteVenue: (venueId: number) => void;
    socialLinks: SocialLinks;
    onUpdateSocialLinks: (links: SocialLinks) => void;
    contactMessages: ContactMessage[];
    onDeleteContactMessage: (messageIds: number[]) => void;
}

type AdminTab = 'venues' | 'inquiries' | 'social';

const AdminPanel: React.FC<AdminPanelProps> = ({ 
    onLogout, 
    venues, 
    onAddVenue, 
    onUpdateVenue, 
    onDeleteVenue, 
    socialLinks, 
    onUpdateSocialLinks, 
    contactMessages,
    onDeleteContactMessage
}) => {
    const [activeTab, setActiveTab] = useState<AdminTab>('venues');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingVenue, setEditingVenue] = useState<Venue | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortKey, setSortKey] = useState<'name' | 'type' | 'location' | 'rating' | 'reviews'>('name');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    const [currentSocialLinks, setCurrentSocialLinks] = useState<SocialLinks>(socialLinks);
    const [socialLinksSaved, setSocialLinksSaved] = useState(false);
    const [selectedMessageIds, setSelectedMessageIds] = useState<number[]>([]);
    const [inquirySearchTerm, setInquirySearchTerm] = useState('');

    // State for delete confirmation modals
    const [isDeleteVenueModalOpen, setIsDeleteVenueModalOpen] = useState(false);
    const [venueToDelete, setVenueToDelete] = useState<number | null>(null);
    const [isDeleteMessagesModalOpen, setIsDeleteMessagesModalOpen] = useState(false);

    useEffect(() => {
        setCurrentSocialLinks(socialLinks);
    }, [socialLinks]);
    
    useEffect(() => {
        // Clear selection when the list of messages changes
        setSelectedMessageIds([]);
    }, [contactMessages]);


    const filteredVenues = useMemo(() => {
        const filtered = venues.filter(venue =>
            !searchTerm.trim() ||
            venue.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            venue.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
            venue.location.toLowerCase().includes(searchTerm.toLowerCase())
        );

        return [...filtered].sort((a, b) => {
            const valA = a[sortKey];
            const valB = b[sortKey];

            let comparison = 0;
            if (typeof valA === 'string' && typeof valB === 'string') {
                comparison = valA.localeCompare(valB);
            } else if (typeof valA === 'number' && typeof valB === 'number') {
                comparison = valA - valB;
            }
            
            return sortOrder === 'asc' ? comparison : -comparison;
        });

    }, [venues, searchTerm, sortKey, sortOrder]);

    const filteredContactMessages = useMemo(() => {
        return contactMessages.filter(msg =>
            !inquirySearchTerm.trim() ||
            msg.name.toLowerCase().includes(inquirySearchTerm.toLowerCase()) ||
            msg.email.toLowerCase().includes(inquirySearchTerm.toLowerCase()) ||
            msg.message.toLowerCase().includes(inquirySearchTerm.toLowerCase())
        );
    }, [contactMessages, inquirySearchTerm]);

    const handleOpenAddModal = () => {
        setEditingVenue(null);
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (venue: Venue) => {
        setEditingVenue(venue);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingVenue(null);
    };

    const handleSaveVenue = (venueData: Omit<Venue, 'id'> | Venue) => {
        if ('id' in venueData) {
            onUpdateVenue(venueData as Venue);
        } else {
            onAddVenue(venueData);
        }
        handleCloseModal();
    };

    const handleDeleteVenueClick = (venueId: number) => {
        setVenueToDelete(venueId);
        setIsDeleteVenueModalOpen(true);
    };

    const handleCloseDeleteVenueModal = () => {
        setIsDeleteVenueModalOpen(false);
        setVenueToDelete(null);
    };

    const handleConfirmDeleteVenue = () => {
        if (venueToDelete !== null) {
            onDeleteVenue(venueToDelete);
        }
        handleCloseDeleteVenueModal();
    };
    
    const handleSelectMessage = (id: number) => {
        setSelectedMessageIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const handleSelectAllMessages = () => {
        const allVisibleIds = filteredContactMessages.map(msg => msg.id);
        const allVisibleAreSelected = allVisibleIds.length > 0 && allVisibleIds.every(id => selectedMessageIds.includes(id));
    
        if (allVisibleAreSelected) {
            // If all visible are selected, deselect them
            setSelectedMessageIds(prev => prev.filter(id => !allVisibleIds.includes(id)));
        } else {
            // Otherwise, select all visible ones (adding to any existing selection)
            const newSelection = new Set([...selectedMessageIds, ...allVisibleIds]);
            setSelectedMessageIds(Array.from(newSelection));
        }
    };
    

    const handleDeleteSelectedMessages = () => {
        if (selectedMessageIds.length > 0) {
            setIsDeleteMessagesModalOpen(true);
        }
    };

    const handleConfirmDeleteMessages = () => {
        onDeleteContactMessage(selectedMessageIds);
        setIsDeleteMessagesModalOpen(false);
        setSelectedMessageIds([]);
    };

    const handleSocialLinkChange = (e: React.ChangeEvent<HTMLInputElement>, platform: keyof SocialLinks) => {
        const { value } = e.target;
        setCurrentSocialLinks(prev => ({ ...prev, [platform]: value }));
        if(socialLinksSaved) setSocialLinksSaved(false);
    };

    const handleSocialLinkSave = () => {
        onUpdateSocialLinks(currentSocialLinks);
        setSocialLinksSaved(true);
        setTimeout(() => setSocialLinksSaved(false), 3000); // Hide message after 3 seconds
    };

    const allVisibleMessagesSelected = filteredContactMessages.length > 0 && filteredContactMessages.every(msg => selectedMessageIds.includes(msg.id));

    const TabButton: React.FC<{ tabId: AdminTab; children: React.ReactNode; }> = ({ tabId, children }) => {
        const isActive = activeTab === tabId;
        return (
            <button
                onClick={() => setActiveTab(tabId)}
                role="tab"
                aria-selected={isActive}
                className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm focus:outline-none ${
                    isActive
                        ? 'border-primary text-primary'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:border-gray-600'
                }`}
            >
                {children}
            </button>
        );
    };

    return (
        <section className="py-8 bg-gray-50 dark:bg-gray-900 min-h-[calc(100vh-200px)]">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Admin Panel</h1>
                    <button 
                        onClick={onLogout} 
                        className="bg-danger text-white px-4 py-2 rounded-md font-semibold hover:bg-opacity-90 transition-colors"
                        aria-label="Logout from admin panel"
                    >
                        Logout
                    </button>
                </div>

                <div className="mb-6 p-4 bg-blue-100 border-l-4 border-blue-500 dark:bg-blue-900/30 dark:border-blue-600 rounded-md" role="status">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <svg className="h-5 w-5 text-blue-500 dark:text-blue-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm text-blue-700 dark:text-blue-300">
                                <span className="font-bold">Data Persistence Notice:</span> Changes are saved to this browser's local storage and will not be visible on other devices. A backend database is required for multi-device synchronization.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="border-b border-gray-200 dark:border-gray-700">
                    <nav className="-mb-px flex space-x-8 overflow-x-auto pb-2" aria-label="Tabs" role="tablist">
                        <TabButton tabId="venues">Manage Venues</TabButton>
                        <TabButton tabId="inquiries">User Inquiries</TabButton>
                        <TabButton tabId="social">Social Links</TabButton>
                    </nav>
                </div>

                <div className="mt-6">
                    {activeTab === 'venues' && (
                        <div role="tabpanel" className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-lg">
                            <div className="px-4 py-5 sm:px-6">
                                <div className="-ml-4 -mt-2 flex items-center justify-between flex-wrap sm:flex-nowrap">
                                    <div className="ml-4 mt-2">
                                        <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-gray-100">
                                            Manage Venues
                                        </h3>
                                        <p className="mt-1 max-w-2xl text-sm text-gray-500 dark:text-gray-400">
                                            A list of all venues in the system.
                                        </p>
                                    </div>
                                    <div className="ml-4 mt-2 flex-shrink-0 flex items-center space-x-2">
                                        <input
                                            type="text"
                                            placeholder="Search..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="block w-full sm:w-auto border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                            aria-label="Search venues in admin panel"
                                        />
                                        <select
                                            id="sort-key"
                                            value={sortKey}
                                            onChange={(e) => setSortKey(e.target.value as any)}
                                            className="block border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                            aria-label="Sort by"
                                        >
                                            <option value="name">Name</option>
                                            <option value="type">Type</option>
                                            <option value="location">Location</option>
                                            <option value="rating">Rating</option>
                                            <option value="reviews">Reviews</option>
                                        </select>
                                        <button
                                            onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                                            className="p-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-primary focus:border-primary"
                                            aria-label={`Current sort order: ${sortOrder === 'asc' ? 'Ascending' : 'Descending'}. Click to toggle.`}
                                        >
                                            {sortOrder === 'asc' ? (
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-700 dark:text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
                                                </svg>
                                            ) : (
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-700 dark:text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                                </svg>
                                            )}
                                        </button>
                                        <button
                                            onClick={handleOpenAddModal}
                                            className="bg-primary text-white px-4 py-2 rounded-md font-semibold hover:bg-opacity-90 whitespace-nowrap"
                                        >
                                            Add New Venue
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <div className="border-t border-gray-200 dark:border-gray-700">
                                <ul role="list" className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {filteredVenues.map((venue) => (
                                        <li key={venue.id} className="px-4 py-4 sm:px-6 hover:bg-light dark:hover:bg-gray-700/50 transition-colors">
                                            <div className="flex items-center justify-between">
                                                <div className="truncate">
                                                    <p className="font-medium text-primary truncate">{venue.name}</p>
                                                    <p className="text-sm text-gray-500 dark:text-gray-400">{venue.type} - {venue.location}</p>
                                                </div>
                                                <div className="ml-2 flex-shrink-0 flex space-x-2">
                                                    <button onClick={() => handleOpenEditModal(venue)} className="px-3 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full hover:bg-gray-200 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Edit</button>
                                                    <button onClick={() => handleDeleteVenueClick(venue.id)} className="px-3 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full hover:bg-red-200 dark:bg-red-900/50 dark:text-red-300 dark:hover:bg-red-900/80">Delete</button>
                                                </div>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    )}
                    {activeTab === 'inquiries' && (
                        <div role="tabpanel" className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-lg">
                            <div className="px-4 py-5 sm:px-6">
                                <div className="flex justify-between items-center flex-wrap gap-2">
                                    <div>
                                        <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-gray-100">User Inquiries</h3>
                                        <p className="mt-1 max-w-2xl text-sm text-gray-500 dark:text-gray-400">Messages submitted through the contact form.</p>
                                    </div>
                                    {contactMessages.length > 0 && (
                                        <button
                                            onClick={handleDeleteSelectedMessages}
                                            disabled={selectedMessageIds.length === 0}
                                            className="bg-danger text-white px-4 py-2 rounded-md font-semibold hover:bg-opacity-90 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                                        >
                                            Delete Selected ({selectedMessageIds.length})
                                        </button>
                                    )}
                                </div>
                            </div>
                            <div className="border-t border-gray-200 dark:border-gray-700">
                                {contactMessages.length > 0 ? (
                                    <>
                                        <div className="px-4 py-4 sm:px-6 border-b border-gray-200 dark:border-gray-700">
                                            <input
                                                type="text"
                                                placeholder="Search inquiries by name, email, or message..."
                                                value={inquirySearchTerm}
                                                onChange={(e) => setInquirySearchTerm(e.target.value)}
                                                className="block w-full max-w-md border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                                aria-label="Search user inquiries"
                                            />
                                        </div>
                                        {filteredContactMessages.length > 0 ? (
                                            <>
                                                <div className="px-4 py-2 bg-gray-50 dark:bg-gray-700/30 flex items-center border-b border-gray-200 dark:border-gray-700">
                                                    <input
                                                        type="checkbox"
                                                        id="select-all-messages"
                                                        className="h-4 w-4 text-primary border-gray-300 rounded focus:ring-primary"
                                                        checked={allVisibleMessagesSelected}
                                                        onChange={handleSelectAllMessages}
                                                        aria-label="Select all messages"
                                                    />
                                                    <label htmlFor="select-all-messages" className="ml-3 text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer">
                                                        Select All
                                                    </label>
                                                </div>
                                                <ul role="list" className="divide-y divide-gray-200 dark:divide-gray-700">
                                                    {filteredContactMessages.map((msg) => (
                                                        <li key={msg.id} className={`transition-colors ${selectedMessageIds.includes(msg.id) ? 'bg-primary/10' : 'hover:bg-light dark:hover:bg-gray-700/50'}`}>
                                                            <label htmlFor={`msg-${msg.id}`} className="flex items-start px-4 py-4 sm:px-6 cursor-pointer">
                                                                <div className="flex items-center h-5 pt-1">
                                                                    <input
                                                                        type="checkbox"
                                                                        id={`msg-${msg.id}`}
                                                                        checked={selectedMessageIds.includes(msg.id)}
                                                                        onChange={() => handleSelectMessage(msg.id)}
                                                                        className="h-4 w-4 text-primary border-gray-300 rounded focus:ring-primary"
                                                                    />
                                                                </div>
                                                                <div className="ml-3 flex-1 pr-4">
                                                                    <div className="flex justify-between items-baseline">
                                                                        <p className="font-medium text-primary truncate">{msg.name} <span className="text-gray-500 dark:text-gray-400 font-normal">&lt;{msg.email}&gt;</span></p>
                                                                        <p className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0 ml-4">
                                                                            {msg.timestamp.toLocaleString()}
                                                                        </p>
                                                                    </div>
                                                                    <p className="text-sm text-gray-900 dark:text-gray-200 mt-1 whitespace-pre-wrap">{msg.message}</p>
                                                                </div>
                                                            </label>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </>
                                        ) : (
                                            <div className="px-4 py-5 sm:p-6 text-center text-gray-500 dark:text-gray-400">
                                                <p>No inquiries found matching your search.</p>
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <div className="px-4 py-5 sm:p-6 text-center text-gray-500 dark:text-gray-400">
                                        <p>No user inquiries yet.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                    {activeTab === 'social' && (
                        <div role="tabpanel" className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-lg">
                            <div className="px-4 py-5 sm:px-6">
                                <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-gray-100">Manage Social Links</h3>
                                <p className="mt-1 max-w-2xl text-sm text-gray-500 dark:text-gray-400">Update the social media URLs for the website footer.</p>
                            </div>
                            <div className="border-t border-gray-200 dark:border-gray-700 px-4 py-5 sm:p-6">
                                <div className="space-y-4">
                                    {(Object.keys(currentSocialLinks) as Array<keyof SocialLinks>).map(platform => (
                                        <div key={platform}>
                                            <label htmlFor={`social-${platform}`} className="block text-sm font-medium text-gray-700 dark:text-gray-300 capitalize">{platform}</label>
                                            <input
                                                type="url"
                                                name={`social-${platform}`}
                                                id={`social-${platform}`}
                                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                                value={currentSocialLinks[platform]}
                                                onChange={(e) => handleSocialLinkChange(e, platform)}
                                                placeholder={`https://www.${platform}.com/...`}
                                            />
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-6 flex justify-end items-center">
                                    {socialLinksSaved && <span className="text-sm text-green-600 dark:text-green-400 mr-4">Links saved successfully!</span>}
                                    <button
                                        onClick={handleSocialLinkSave}
                                        className="bg-primary text-white px-4 py-2 rounded-md font-semibold hover:bg-opacity-90"
                                    >
                                        Save Social Links
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

            </div>
            {isModalOpen && (
                <VenueFormModal
                    isOpen={isModalOpen}
                    onClose={handleCloseModal}
                    onSave={handleSaveVenue}
                    venue={editingVenue}
                />
            )}
            <ConfirmationModal 
                isOpen={isDeleteVenueModalOpen}
                onClose={handleCloseDeleteVenueModal}
                onConfirm={handleConfirmDeleteVenue}
                title="Delete Venue"
                message="Are you sure you want to delete this venue? This action cannot be undone."
            />
             <ConfirmationModal 
                isOpen={isDeleteMessagesModalOpen}
                onClose={() => setIsDeleteMessagesModalOpen(false)}
                onConfirm={handleConfirmDeleteMessages}
                title={`Delete ${selectedMessageIds.length} Inquiries`}
                message={`Are you sure you want to delete the ${selectedMessageIds.length} selected inquiries? This action is permanent.`}
            />
        </section>
    );
};

export default AdminPanel;