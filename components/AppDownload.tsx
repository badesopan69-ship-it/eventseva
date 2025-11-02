import React from 'react';

const GooglePlayIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 512 512">
        <path fill="#4CAF50" d="M113.6 356.4l-68 38.9v-77.7z"/>
        <path fill="#F44336" d="M45.6 116.7l210.5 210.4 86.2-86.2-296.7-124.2z"/>
        <path fill="#FFC107" d="M342.3 221.2L113.6 440 228.7-218.8z"/>
        <path fill="#2196F3" d="M451.1 249.5l-86.2 86.2-132.8-76.4 219-10.8z"/>
        <path fill="#E0E0E0" d="M45.6 116.7l68 239.7 228.7-218.8L45.6 116.7z" opacity=".15"/>
    </svg>
);

const AppStoreIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 384 512">
        <path fill="currentColor" d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C39.2 141.6 0 184.8 0 241.2c0 62.6 40.8 153.4 99.9 153.4 33.3 0 62.7-23.6 85.3-23.6 22.5 0 53.3 23.6 86.4 23.6 40.7 0 100.2-114.2 100.2-181.7-.1-24.8-11.9-48.8-33.1-65.8zM216.5 81.6c13.2-13.2 24.2-30.8 24.2-51.6 0-20.8-10.9-34.9-30.8-34.9-15 0-32.3 10.9-45.1 22.9-13.2 13.2-24.2 30.8-24.2 51.6 0 20.8 10.9 34.9 30.8 34.9 15 0 32.3-10.9 45.1-22.9z"/>
    </svg>
);

const ApkIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);


const AppDownload: React.FC = () => {
    return (
        <section id="app-download" className="py-16 bg-secondary" data-aos="fade-up">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col items-center text-center">
                    <div className="max-w-xl">
                        <h2 className="text-3xl lg:text-4xl font-bold text-white mb-3">Get The EventSeva App</h2>
                        <p className="text-gray-300 mb-8">
                            Manage your bookings, get instant notifications, and discover exclusive deals, all from your phone.
                        </p>
                        <div className="flex flex-wrap justify-center items-center gap-4">
                            <a 
                                href="#" 
                                className="bg-gray-700 text-white rounded-lg px-4 py-2 flex items-center space-x-3 hover:bg-gray-600 transition-colors"
                                aria-label="Download on the App Store"
                            >
                                <AppStoreIcon />
                                <div>
                                    <p className="text-xs font-light">Download on the</p>
                                    <p className="text-lg font-semibold -mt-1">App Store</p>
                                </div>
                            </a>
                             <a 
                                href="#" 
                                className="bg-gray-700 text-white rounded-lg px-4 py-2 flex items-center space-x-3 hover:bg-gray-600 transition-colors"
                                aria-label="Get it on Google Play"
                            >
                                <GooglePlayIcon />
                                <div>
                                    <p className="text-xs font-light">GET IT ON</p>
                                    <p className="text-lg font-semibold -mt-1">Google Play</p>
                                </div>
                            </a>
                            <a 
                                href="/eventseva.apk" 
                                download="EventSeva.apk"
                                className="bg-gray-700 text-white rounded-lg px-4 py-2 flex items-center space-x-3 hover:bg-gray-600 transition-colors"
                                aria-label="Download the APK directly"
                            >
                                <ApkIcon />
                                <div>
                                    <p className="text-xs font-light">Direct Download</p>
                                    <p className="text-lg font-semibold -mt-1">Download APK</p>
                                </div>
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default AppDownload;