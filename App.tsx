
import React, { useState, useMemo, useEffect } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import Header from './components/Header';
import SearchSection from './components/Hero';
import FeaturedMandaps from './components/Services';
import PopularVenues from './components/Gallery';
import AppDownload from './components/AppDownload';
import NeedHelp from './components/About';
import VenueDetailPage from './components/FloatingButtons';
import Footer from './components/Footer';
import AdminLogin from './components/AdminLogin';
import AdminPanel from './components/AdminPanel';
import { INITIAL_VENUES, NavView, PHONE_LINK, WHATSAPP_LINK, INITIAL_SOCIAL_LINKS, SocialLinks } from './constants';
import InstallPWA from './components/InstallPWA';
import ScrollToTopButton from './components/ScrollToTopButton';

export interface Venue {
    id: number;
    name: string;
    type: string;
    location: string;
    rating: number;
    reviews: number;
    isTrending: boolean;
    bgColor: string;
    imageText: string;
    images: string[];
    whatsappNumber?: string;
    callNumber?: string;
}

export interface ContactMessage {
    id: number;
    name: string;
    email: string;
    message: string;
    timestamp: Date;
}

const App: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        return savedTheme as 'light' | 'dark';
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const [view, setView] = useState<NavView | 'details' | 'admin-login' | 'admin-panel'>('home');
  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  
  const [venues, setVenues] = useState<Venue[]>(() => {
    try {
      const savedVenues = localStorage.getItem('eventseva_venues');
      return savedVenues ? JSON.parse(savedVenues) : INITIAL_VENUES;
    } catch (error) {
      console.error("Error loading venues from localStorage", error);
      return INITIAL_VENUES;
    }
  });

  const [searchQuery, setSearchQuery] = useState('');

  const [socialLinks, setSocialLinks] = useState<SocialLinks>(() => {
    try {
        const savedLinks = localStorage.getItem('eventseva_socialLinks');
        return savedLinks ? JSON.parse(savedLinks) : INITIAL_SOCIAL_LINKS;
    } catch (error) {
        console.error("Error loading social links from localStorage", error);
        return INITIAL_SOCIAL_LINKS;
    }
  });

  const [contactMessages, setContactMessages] = useState<ContactMessage[]>(() => {
    try {
        const savedMessages = localStorage.getItem('eventseva_contactMessages');
        if (savedMessages) {
            return JSON.parse(savedMessages).map((msg: any) => ({
                ...msg,
                timestamp: new Date(msg.timestamp) // Re-hydrate Date objects
            }));
        }
        return [];
    } catch (error) {
        console.error("Error loading contact messages from localStorage", error);
        return [];
    }
  });
  
  const [animationKey, setAnimationKey] = useState(0);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // --- Data Persistence Effects ---
  useEffect(() => {
    try {
      localStorage.setItem('eventseva_venues', JSON.stringify(venues));
    } catch (error) {
      console.error("Error saving venues to localStorage", error);
    }
  }, [venues]);

  useEffect(() => {
    try {
      localStorage.setItem('eventseva_socialLinks', JSON.stringify(socialLinks));
    } catch (error) {
      console.error("Error saving social links to localStorage", error);
    }
  }, [socialLinks]);

  useEffect(() => {
    try {
      localStorage.setItem('eventseva_contactMessages', JSON.stringify(contactMessages));
    } catch (error) {
      console.error("Error saving contact messages to localStorage", error);
    }
  }, [contactMessages]);
  // --- End Data Persistence ---

  // --- Cross-tab State Sync Effect ---
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      // Ignore events that are not from localStorage or don't have a value
      if (event.storageArea !== localStorage || !event.key || !event.newValue) {
        return;
      }

      try {
        switch (event.key) {
          case 'eventseva_venues': {
            const updatedVenues = JSON.parse(event.newValue);
            // Add validation to ensure the data is an array before setting state
            if (Array.isArray(updatedVenues)) {
              setVenues(updatedVenues);
            } else {
              console.warn("Received non-array data for venues from storage event.");
            }
            break;
          }
          case 'eventseva_socialLinks': {
            const updatedLinks = JSON.parse(event.newValue);
            // Add validation for social links object
            if (typeof updatedLinks === 'object' && updatedLinks !== null && !Array.isArray(updatedLinks)) {
              setSocialLinks(updatedLinks);
            } else {
              console.warn("Received invalid data for social links from storage event.");
            }
            break;
          }
          case 'eventseva_contactMessages': {
            const updatedMessages = JSON.parse(event.newValue);
            // Add validation to ensure the data is an array before processing
            if (Array.isArray(updatedMessages)) {
              const hydratedMessages = updatedMessages.map((msg: any) => ({
                ...msg,
                timestamp: new Date(msg.timestamp),
              }));
              setContactMessages(hydratedMessages);
            } else {
              console.warn("Received non-array data for contact messages from storage event.");
            }
            break;
          }
          default:
            // Do nothing for other keys
            break;
        }
      } catch (error) {
        console.error("Error processing storage event:", error);
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);
  // --- End Cross-tab State Sync ---

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  useEffect(() => {
    const AOS = (window as any).AOS;
    if (AOS) {
      AOS.init({
        duration: 800,
        once: true,
      });
    }
  }, []);

  useEffect(() => {
    const generateMissingImages = async () => {
        const venuesToUpdate = venues.filter(v => !v.images || v.images.length === 0);
        
        if (venuesToUpdate.length > 0) {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

            const createImageGenerationPrompt = (name: string, type: string): string => {
                const lowercasedType = type.toLowerCase();
                const commonStyle = "photorealistic, cinematic lighting, vibrant colors, high detail, professional photography, elegant, luxurious, aspirational. The image must be suitable for a premium event booking website. Crucially, there should be absolutely no people, text, or logos visible in the image.";

                // Service-based prompts
                if (/photograph|cinematic|video/i.test(lowercasedType)) {
                    return `Ultra-realistic photo of a professional videography setup at a luxury wedding. A high-end cinema camera is on a gimbal, surrounded by softbox lighting. In the background, a beautifully decorated, out-of-focus reception hall with warm, ambient light. ${commonStyle}`;
                }
                if (/catering/i.test(lowercasedType)) {
                    return `Mouth-watering photo of a gourmet catering buffet at an exclusive event. A long table is laden with artfully arranged canapés, charcuterie boards, and miniature desserts. The lighting is bright and clean, highlighting the freshness of the food. ${commonStyle}`;
                }
                if (/dj|band|music/i.test(lowercasedType)) {
                    return `Energetic, wide-angle shot of a state-of-the-art DJ booth on a stage at a wedding. The booth has sleek turntables and a mixer, bathed in dynamic purple and blue uplighting. A large LED screen in the background displays abstract visuals. ${commonStyle}`;
                }
                if (/decoration/i.test(lowercasedType)) {
                    return `A magical wedding ceremony aisle decorated with a breathtaking floral archway of white roses and eucalyptus. The aisle is lined with glowing candles in glass cylinders. The lighting is soft and romantic, creating a dreamy atmosphere. ${commonStyle}`;
                }

                // Venue-based prompts, using the venue name for context
                if (lowercasedType.includes('palace') || lowercasedType.includes('royal')) {
                    return `A majestic, photorealistic image of the grand ballroom in a royal palace venue named "${name}", prepared for a wedding reception. Crystal chandeliers hang from a high, ornate ceiling. Round tables are dressed in gold and white linens with elaborate floral centerpieces. ${commonStyle}`;
                }
                if (lowercasedType.includes('hall') || lowercasedType.includes('ceremony')) {
                    return `A beautifully decorated, spacious wedding hall named '${name}'. The view is from the entrance, looking towards a grand stage adorned with white drapery and flowers. Tables are set for guests with tall, elegant centerpieces. The lighting is a mix of warm chandeliers and soft, colored uplighting. ${commonStyle}`;
                }
                if (lowercasedType.includes('mandap')) {
                    return `A stunning, photorealistic image of a traditional Indian wedding "mandap" at sunset, located in an outdoor garden at "${name}". The mandap is intricately decorated with marigolds, red roses, and flowing silk drapes. Four pillars are wrapped in flowers. The sunset casts a warm, golden hour glow. ${commonStyle}`;
                }
                if (lowercasedType.includes('garden') || lowercasedType.includes('lawn')) {
                    return `An enchanting outdoor wedding reception on a lush green lawn at "${name}". Elegantly set dining tables are scattered under a canopy of glowing string lights. A rustic wooden floral arch stands at one end. The background shows a serene garden at twilight. ${commonStyle}`;
                }
                
                // Fallback prompt for any other type
                return `A professional, high-quality photograph of a beautiful event space for a ${type}, named "${name}". The scene is elegantly decorated, well-lit, and ready for a celebration. The style is modern, clean, and aspirational. ${commonStyle}`;
            };

            venuesToUpdate.forEach(async (venue) => {
                try {
                    const prompt = createImageGenerationPrompt(venue.name, venue.type);
                    
                    const response = await ai.models.generateImages({
                        model: 'imagen-4.0-generate-001',
                        prompt,
                        config: {
                            numberOfImages: 1,
                            outputMimeType: 'image/jpeg',
                            aspectRatio: '16:9',
                        },
                    });

                    if (response.generatedImages && response.generatedImages.length > 0) {
                        const base64ImageBytes = response.generatedImages[0].image.imageBytes;
                        const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
                        
                        setVenues(prevVenues => 
                            prevVenues.map(v => 
                                v.id === venue.id ? { ...v, images: [imageUrl] } : v
                            )
                        );
                    }
                } catch (error) {
                    console.error(`Error generating image for ${venue.name}:`, error);
                }
            });
        }
    };
    // This effect runs once on mount. It checks the venues loaded from localStorage
    // and generates images for any that are missing them.
    generateMissingImages();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Dynamic Meta Tags Effect
  useEffect(() => {
    const updateMetaTags = async () => {
        if (!searchQuery.trim()) {
            // Reset to default if search is cleared
            document.title = 'इव्हेंट सेवा - बुकिंग, मॅनेजमेंट आणि इव्हेंट अनुभव';
            const metaDescription = document.querySelector('meta[name="description"]');
            if (metaDescription) {
                metaDescription.setAttribute("content", "इव्हेंट सेवा: लग्न, वाढदिवस, कॉर्पोरेट इव्हेंट्ससाठी बुकिंग आणि प्लॅनिंग अॅप.");
            }
            const ogTitle = document.querySelector('meta[property="og:title"]');
            if (ogTitle) {
                ogTitle.setAttribute("content", "Event Seva - Make your event a pro");
            }
            const ogDescription = document.querySelector('meta[property="og:description"]');
            if (ogDescription) {
                ogDescription.setAttribute("content", "Book weddings, parties, corporate events in just one click.");
            }
            const metaKeywords = document.querySelector('meta[name="keywords"]');
            if (metaKeywords) {
                metaKeywords.setAttribute("content", "इव्हेंट बुकिंग, इव्हेंट मॅनेजमेंट, event service app, event planning, event booking India");
            }
            return;
        }

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const prompt = `You are an SEO expert for an event booking website called "Event Seva". Generate a concise, SEO-friendly page title, meta description, and a comma-separated string of 5-7 relevant keywords for a search results page based on the following user query: "${searchQuery}". The response must be in JSON format with three keys: "title", "description", and "keywords". The title should be engaging and include the query and brand name. The description should be a compelling call-to-action, encouraging users to explore the search results.`;

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            title: {
                                type: Type.STRING,
                                description: "A short, SEO-friendly page title."
                            },
                            description: {
                                type: Type.STRING,
                                description: "A compelling meta description for the search results page."
                            },
                            keywords: {
                                type: Type.STRING,
                                description: "A comma-separated string of 5-7 relevant SEO keywords."
                            },
                        },
                        required: ["title", "description", "keywords"],
                    },
                },
            });

            const jsonString = response.text.trim();
            const metaData = JSON.parse(jsonString);

            if (metaData.title) {
                document.title = metaData.title;
                const ogTitle = document.querySelector('meta[property="og:title"]');
                if (ogTitle) {
                    ogTitle.setAttribute('content', metaData.title);
                }
            }
            if (metaData.description) {
                const metaDescription = document.querySelector('meta[name="description"]');
                if (metaDescription) {
                    metaDescription.setAttribute('content', metaData.description);
                }
                const ogDescription = document.querySelector('meta[property="og:description"]');
                if (ogDescription) {
                    ogDescription.setAttribute('content', metaData.description);
                }
            }
            if (metaData.keywords) {
                const metaKeywords = document.querySelector('meta[name="keywords"]');
                if (metaKeywords) {
                    metaKeywords.setAttribute('content', metaData.keywords);
                }
            }

        } catch (error) {
            console.error("Error generating dynamic meta tags:", error);
            // Fallback to a generic title/description/keywords if API fails
            const capitalizedQuery = searchQuery.charAt(0).toUpperCase() + searchQuery.slice(1);
            const fallbackTitle = `${capitalizedQuery} Bookings - Event Seva`;
            const fallbackDesc = `Find the best services and venues for ${searchQuery} on Event Seva.`;
            const fallbackKeywords = `${searchQuery}, event booking, event management, Event Seva`;
            
            document.title = fallbackTitle;
            const metaDescription = document.querySelector('meta[name="description"]');
            if (metaDescription) {
                metaDescription.setAttribute("content", fallbackDesc);
            }
            const ogTitle = document.querySelector('meta[property="og:title"]');
            if (ogTitle) {
                ogTitle.setAttribute("content", fallbackTitle);
            }
            const ogDescription = document.querySelector('meta[property="og:description"]');
            if (ogDescription) {
                ogDescription.setAttribute("content", fallbackDesc);
            }
            const metaKeywords = document.querySelector('meta[name="keywords"]');
            if (metaKeywords) {
                metaKeywords.setAttribute("content", fallbackKeywords);
            }
        }
    };

    const debounceTimer = setTimeout(() => {
        updateMetaTags();
    }, 500); // Add a small delay to avoid too many API calls while typing

    return () => clearTimeout(debounceTimer);
}, [searchQuery]);


  const handleSelectVenue = (venue: Venue) => {
    setSelectedVenue(venue);
    setView('details');
    setAnimationKey(prevKey => prevKey + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoBack = () => {
    setSelectedVenue(null);
    setView('home');
    setAnimationKey(prevKey => prevKey + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (newView: NavView) => {
    if (newView === 'home') {
        setSelectedVenue(null);
    }
    setView(newView);
    setAnimationKey(prevKey => prevKey + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const handleGoToAdminLogin = () => {
    setView('admin-login');
    setAnimationKey(prevKey => prevKey + 1);
  };

  const handleLoginSuccess = () => {
      setIsAdmin(true);
      setView('admin-panel');
      setAnimationKey(prevKey => prevKey + 1);
  };

  const handleLogout = () => {
      setIsAdmin(false);
      setView('home');
      setAnimationKey(prevKey => prevKey + 1);
  };

  const handleAddVenue = (venue: Omit<Venue, 'id'>) => {
    setVenues(prevVenues => [
      ...prevVenues,
      { ...venue, id: Date.now() } // Use timestamp for a unique ID
    ]);
  };

  const handleUpdateVenue = (updatedVenue: Venue) => {
    setVenues(prevVenues => 
      prevVenues.map(venue => venue.id === updatedVenue.id ? updatedVenue : venue)
    );
  };

  const handleDeleteVenue = (venueId: number) => {
    setVenues(prevVenues => prevVenues.filter(venue => venue.id !== venueId));
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleUpdateSocialLinks = (newLinks: SocialLinks) => {
    setSocialLinks(newLinks);
  };

  const handleAddContactMessage = (message: Omit<ContactMessage, 'id' | 'timestamp'>) => {
    const newMessage: ContactMessage = {
        ...message,
        id: Date.now(),
        timestamp: new Date(),
    };
    setContactMessages(prevMessages => [newMessage, ...prevMessages]);
  };

  const handleDeleteContactMessage = (messageIds: number[]) => {
    setContactMessages(prevMessages => prevMessages.filter(msg => !messageIds.includes(msg.id)));
  };

  const filteredVenues = useMemo(() => {
    const trimmedQuery = searchQuery.trim();
    if (!trimmedQuery) {
      return venues;
    }

    // Check if the search query is a number (for rating filter)
    const ratingQuery = parseFloat(trimmedQuery);
    const isRatingSearch = !isNaN(ratingQuery) && /^\d*\.?\d+$/.test(trimmedQuery);

    if (isRatingSearch) {
      return venues.filter(venue => venue.rating >= ratingQuery);
    }

    // Default text search (case-insensitive)
    const lowercasedQuery = trimmedQuery.toLowerCase();
    return venues.filter(venue =>
      venue.name.toLowerCase().includes(lowercasedQuery) ||
      venue.type.toLowerCase().includes(lowercasedQuery) ||
      venue.location.toLowerCase().includes(lowercasedQuery)
    );
  }, [venues, searchQuery]);


  const HomePage = () => (
    <>
        <SearchSection onSearch={handleSearch} />
        <FeaturedMandaps onVenueSelect={handleSelectVenue} venues={filteredVenues} />
        <PopularVenues onVenueSelect={handleSelectVenue} venues={filteredVenues} />
        <AppDownload />
        <NeedHelp onAddMessage={handleAddContactMessage} />
    </>
  );

  const DetailPage = () => (
    <>
      {selectedVenue && <VenueDetailPage venue={selectedVenue} onGoBack={handleGoBack} />}
      <NeedHelp onAddMessage={handleAddContactMessage} />
    </>
  );

  const AdminLoginPage = () => (
    <AdminLogin onLoginSuccess={handleLoginSuccess} />
  );

  const AdminPanelPage = () => (
    <AdminPanel 
      onLogout={handleLogout} 
      venues={venues}
      onAddVenue={handleAddVenue}
      onUpdateVenue={handleUpdateVenue}
      onDeleteVenue={handleDeleteVenue}
      socialLinks={socialLinks}
      onUpdateSocialLinks={handleUpdateSocialLinks}
      contactMessages={contactMessages}
      onDeleteContactMessage={handleDeleteContactMessage}
    />
  );

  const PHPage = () => (
    <div className="min-h-[calc(100vh-400px)]">
      <NeedHelp onAddMessage={handleAddContactMessage} />
    </div>
  );
  
  const renderContent = () => {
    switch (view) {
        case 'admin-login':
            return <AdminLoginPage />;
        case 'admin-panel':
            return isAdmin ? <AdminPanelPage /> : <AdminLoginPage />;
        case 'details':
            return <DetailPage />;
        case 'ph':
            return <PHPage />;
        case 'home':
        default:
            return <HomePage />;
    }
  };


  return (
    <div className="bg-white dark:bg-gray-900 font-sans text-secondary dark:text-gray-300">
      <Header onNavigate={handleNavigate} theme={theme} onToggleTheme={toggleTheme} />
      <main>
        <div key={animationKey} className="page-transition-enter">
            {renderContent()}
        </div>
      </main>
      <Footer onAdminClick={handleGoToAdminLogin} socialLinks={socialLinks} />
      <InstallPWA />
      <ScrollToTopButton />
    </div>
  );
};

export default App;
