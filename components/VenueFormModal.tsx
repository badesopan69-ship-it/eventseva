

import React, { useState, useEffect } from 'react';
import { Venue } from '../../App';
import { GoogleGenAI } from "@google/genai";

interface VenueFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (venue: Omit<Venue, 'id'> | Venue) => void;
    venue: Venue | null;
}

const VenueFormModal: React.FC<VenueFormModalProps> = ({ isOpen, onClose, onSave, venue }) => {
    const [formData, setFormData] = useState({
        name: '',
        type: '',
        location: '',
        rating: 0,
        reviews: 0,
        isTrending: false,
        bgColor: 'bg-gray-100',
        imageText: '',
        images: [] as string[],
        whatsappNumber: '',
        callNumber: '',
    });
    const [isSaving, setIsSaving] = useState(false);
    const [isGeneratingImages, setIsGeneratingImages] = useState(false);

    // State for drag-and-drop image sorting
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
    const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

    useEffect(() => {
        if (venue) {
            setFormData({
                name: venue.name,
                type: venue.type,
                location: venue.location,
                rating: venue.rating,
                reviews: venue.reviews,
                isTrending: venue.isTrending,
                bgColor: venue.bgColor,
                imageText: venue.imageText,
                images: venue.images,
                whatsappNumber: venue.whatsappNumber || '',
                callNumber: venue.callNumber || '',
            });
        } else {
            setFormData({
                name: '',
                type: '',
                location: '',
                rating: 0,
                reviews: 0,
                isTrending: false,
                bgColor: 'bg-gray-100',
                imageText: '',
                images: [],
                whatsappNumber: '',
                callNumber: '',
            });
        }
    }, [venue, isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;

        if (type === 'checkbox') {
            const { checked } = e.target as HTMLInputElement;
            setFormData(prev => ({ ...prev, [name]: checked }));
        } else if (type === 'number') {
            setFormData(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const files = Array.from(e.target.files);
            const imagePromises = files.map((file: File) => {
                return new Promise<string>((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        resolve(event.target?.result as string);
                    };
                    reader.onerror = reject;
                    reader.readAsDataURL(file);
                });
            });

            Promise.all(imagePromises).then(base64Images => {
                setFormData(prev => ({ ...prev, images: [...prev.images, ...base64Images] }));
            });
        }
    };

    const handleRemoveImage = (indexToRemove: number) => {
        setFormData(prev => ({
            ...prev,
            images: prev.images.filter((_, index) => index !== indexToRemove),
        }));
    };

    const generateImages = async (count: number): Promise<string[]> => {
        if (count <= 0 || !formData.name || !formData.type) {
            alert("Please provide a Venue Name and Type before generating images.");
            return [];
        }
        
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const generationPromises = [];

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

                // Venue-based prompts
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

            for (let i = 0; i < count; i++) {
                const prompt = createImageGenerationPrompt(formData.name, formData.type);

                generationPromises.push(ai.models.generateImages({
                    model: 'imagen-4.0-generate-001',
                    prompt,
                    config: {
                        numberOfImages: 1,
                        outputMimeType: 'image/jpeg',
                        aspectRatio: '16:9',
                    },
                }));
            }

            const responses = await Promise.all(generationPromises);
            return responses.map(response => {
                if (response.generatedImages && response.generatedImages.length > 0) {
                    const base64ImageBytes = response.generatedImages[0].image.imageBytes;
                    return `data:image/jpeg;base64,${base64ImageBytes}`;
                }
                return null;
            }).filter((img): img is string => img !== null);

        } catch (error) {
            console.error("Error generating images:", error);
            alert("There was an error generating images. Please try again.");
            return [];
        }
    };

    const handleGenerateImages = async () => {
        const imagesToGenerate = 4 - formData.images.length;
        if (imagesToGenerate <= 0) return;

        setIsGeneratingImages(true);
        const newImages = await generateImages(imagesToGenerate);
        setFormData(prev => ({ ...prev, images: [...prev.images, ...newImages] }));
        setIsGeneratingImages(false);
    };


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        
        let finalImages = [...formData.images];
        const imagesToGenerate = 4 - finalImages.length;

        if (imagesToGenerate > 0) {
            setIsGeneratingImages(true);
            const generatedImages = await generateImages(imagesToGenerate);
            setIsGeneratingImages(false);
            finalImages = [...finalImages, ...generatedImages];
        }
        
        const finalFormData = { ...formData, images: finalImages };
        const dataToSave = venue ? { ...finalFormData, id: venue.id } : finalFormData;
        onSave(dataToSave);
        setIsSaving(false);
    };
    
    // Drag-and-drop handlers for sorting images
    const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
        setDraggedIndex(index);
        e.dataTransfer.effectAllowed = 'move';
    };
    
    const handleDragOver = (e: React.DragEvent<HTMLDivElement>, index: number) => {
        e.preventDefault();
        if (index !== dragOverIndex) {
            setDragOverIndex(index);
        }
    };
    
    const handleDragLeave = () => {
        setDragOverIndex(null);
    };
    
    const handleDrop = (targetIndex: number) => {
        if (draggedIndex === null || draggedIndex === targetIndex) {
            setDraggedIndex(null);
            setDragOverIndex(null);
            return;
        }
    
        const newImages = [...formData.images];
        const draggedItem = newImages.splice(draggedIndex, 1)[0];
        newImages.splice(targetIndex, 0, draggedItem);
    
        setFormData(prev => ({ ...prev, images: newImages }));
        setDraggedIndex(null);
        setDragOverIndex(null);
    };
    
    const handleDragEnd = () => {
        setDraggedIndex(null);
        setDragOverIndex(null);
    };


    if (!isOpen) return null;

    const canGenerateMoreImages = formData.images.length < 4;
    const isBusy = isSaving || isGeneratingImages;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center" aria-modal="true" role="dialog">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
                <h2 className="text-2xl font-bold mb-4 dark:text-white">{venue ? 'Edit Venue' : 'Add New Venue'}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Venue Name</label>
                        <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                    </div>
                    <div>
                        <label htmlFor="type" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Venue Type</label>
                        <input type="text" name="type" id="type" value={formData.type} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                    </div>
                    <div>
                        <label htmlFor="location" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Location</label>
                        <input type="text" name="location" id="location" value={formData.location} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                    </div>
                    <div>
                        <label htmlFor="whatsappNumber" className="block text-sm font-medium text-gray-700 dark:text-gray-300">WhatsApp Number</label>
                        <input type="text" name="whatsappNumber" id="whatsappNumber" value={formData.whatsappNumber} onChange={handleChange} placeholder="+911234567890" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                    </div>
                    <div>
                        <label htmlFor="callNumber" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Call Number</label>
                        <input type="text" name="callNumber" id="callNumber" value={formData.callNumber} onChange={handleChange} placeholder="+911234567890" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                    </div>
                    <div>
                        <label htmlFor="images" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Venue Images (up to 4)</label>
                        <input type="file" name="images" id="images" accept="image/*" multiple onChange={handleImageChange} className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-opacity-90 dark:text-gray-400" />
                        
                        {canGenerateMoreImages && (
                             <button 
                                type="button" 
                                onClick={handleGenerateImages} 
                                disabled={isBusy}
                                className="mt-2 w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
                            >
                                {isGeneratingImages ? (
                                     <>
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Generating...
                                    </>
                                ) : `Generate ${4 - formData.images.length} AI Image(s)`}
                            </button>
                        )}

                        {formData.images.length > 0 && (
                            <>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">Drag and drop to reorder images.</p>
                                <div className="mt-2 grid grid-cols-3 sm:grid-cols-4 gap-2">
                                    {formData.images.map((img, index) => (
                                        <div
                                            key={img}
                                            draggable
                                            onDragStart={(e) => handleDragStart(e, index)}
                                            onDragOver={(e) => handleDragOver(e, index)}
                                            onDragLeave={handleDragLeave}
                                            onDrop={() => handleDrop(index)}
                                            onDragEnd={handleDragEnd}
                                            className={`relative group aspect-video rounded-md overflow-hidden bg-gray-100 cursor-move transition-all duration-200 
                                                ${draggedIndex === index ? 'opacity-30 scale-95 shadow-lg' : 'opacity-100'}
                                                ${dragOverIndex === index && draggedIndex !== index ? 'ring-2 ring-primary ring-offset-2' : ''}
                                            `}
                                        >
                                            <img src={img} alt={`Venue preview ${index + 1}`} className="h-full w-full object-cover pointer-events-none" />
                                            <button 
                                                type="button" 
                                                onClick={() => handleRemoveImage(index)} 
                                                className="absolute top-1 right-1 bg-black bg-opacity-50 text-white rounded-full p-1 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                                                aria-label={`Remove image ${index + 1}`}
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                     <div>
                        <label htmlFor="imageText" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Image Fallback Text (if no image)</label>
                        <input type="text" name="imageText" id="imageText" value={formData.imageText} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="rating" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Rating (0-5)</label>
                            <input type="number" name="rating" id="rating" value={formData.rating} onChange={handleChange} required min="0" max="5" step="0.1" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                        </div>
                        <div>
                            <label htmlFor="reviews" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Number of Reviews</label>
                            <input type="number" name="reviews" id="reviews" value={formData.reviews} onChange={handleChange} required min="0" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                        </div>
                    </div>
                     <div>
                        <label htmlFor="bgColor" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Placeholder BG Color (if no image)</label>
                        <input type="text" name="bgColor" id="bgColor" value={formData.bgColor} onChange={handleChange} required placeholder="e.g., bg-blue-100" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                    </div>
                    <div className="flex items-start">
                        <div className="flex items-center h-5">
                            <input id="isTrending" name="isTrending" type="checkbox" checked={formData.isTrending} onChange={handleChange} className="focus:ring-primary h-4 w-4 text-primary border-gray-300 rounded" />
                        </div>
                        <div className="ml-3 text-sm">
                            <label htmlFor="isTrending" className="font-medium text-gray-700 dark:text-gray-300">Is Trending?</label>
                            <p className="text-gray-500 dark:text-gray-400">Trending venues will appear in the "Featured Mandaps" section.</p>
                        </div>
                    </div>
                    <div className="flex justify-end space-x-3 pt-4">
                        <button type="button" onClick={onClose} className="bg-white dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-gray-200 py-2 px-4 border border-gray-300 dark:border-gray-500 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
                            Cancel
                        </button>
                        <button type="submit" disabled={isBusy} className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:bg-gray-400 disabled:cursor-not-allowed">
                            {isBusy || isGeneratingImages ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    {isSaving ? 'Saving...' : 'Generating & Saving...'}
                                </>
                            ) : 'Save Venue'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default VenueFormModal;
