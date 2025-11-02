
import React, { useState, useEffect } from 'react';

// Define the BeforeInstallPromptEvent interface as it's not in standard TS lib
interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

const InstallPWA: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault();
      // Stash the event so it can be triggered later.
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setIsVisible(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Optional: Listen for the appinstalled event
    const handleAppInstalled = () => {
        // Hide the install prompt
        setDeferredPrompt(null);
        setIsVisible(false);
        console.log('PWA was installed');
    };

    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      return;
    }
    // Show the install prompt
    await deferredPrompt.prompt();
    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User response to the install prompt: ${outcome}`);
    // We've used the prompt, and can't use it again, clear it
    setDeferredPrompt(null);
    setIsVisible(false);
  };

  const handleDismissClick = () => {
    setIsVisible(false);
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div
      className="fixed bottom-0 left-0 right-0 bg-gray-800 text-white p-4 shadow-lg z-50 transform transition-transform duration-300 ease-out translate-y-0"
      role="dialog"
      aria-live="polite"
      aria-label="Install App Prompt"
    >
      <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <img src="/vite.svg" alt="EventSeva Logo" className="h-10 w-10 bg-white p-1 rounded-lg" />
            <div>
              <p className="font-bold">Install EventSeva</p>
              <p className="text-sm text-gray-300 hidden sm:block">Add to your home screen for a better experience.</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handleInstallClick}
              className="bg-primary text-white px-5 py-2 rounded-md font-semibold hover:bg-opacity-90 whitespace-nowrap"
              aria-label="Install EventSeva App"
            >
                Install
            </button>
            <button
              onClick={handleDismissClick}
              className="text-gray-400 hover:text-white"
              aria-label="Dismiss install prompt"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
      </div>
    </div>
  );
};

export default InstallPWA;
