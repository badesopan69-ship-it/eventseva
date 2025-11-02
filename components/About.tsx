
import React, { useState } from 'react';
import { PHONE_LINK, WHATSAPP_LINK } from '../constants';

interface NeedHelpProps {
  onAddMessage: (message: { name: string; email: string; message: string; }) => void;
}

const NeedHelp: React.FC<NeedHelpProps> = ({ onAddMessage }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      setIsSubmitting(true);
      setIsSuccess(false);

      // Simulate API call to a placeholder endpoint
      setTimeout(() => {
          console.log('Form submitted to placeholder API:', { name, email, message });
          onAddMessage({ name, email, message });

          setIsSubmitting(false);
          setIsSuccess(true);
          setName('');
          setEmail('');
          setMessage('');

          // Hide success message after 3 seconds
          setTimeout(() => setIsSuccess(false), 3000);
      }, 1000);
  };

  return (
    <section id="help" className="py-12 border-t dark:border-gray-700" data-aos="fade-up">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Need Help?</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2 mb-6">Our team is ready to help you. Reach out via call, WhatsApp, or the form below.</p>
          <div className="flex justify-center items-center space-x-4">
              <a href={PHONE_LINK} className="px-6 py-2 border border-gray-800 dark:border-gray-300 rounded-md font-semibold text-gray-800 dark:text-gray-300 hover:bg-gray-800 hover:text-white dark:hover:bg-gray-300 dark:hover:text-gray-900 transition-colors">
                  Call Here
              </a>
              <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="px-6 py-2 bg-primary text-white rounded-md font-semibold hover:bg-opacity-90">
                  WhatsApp
              </a>
          </div>
        </div>

        <div className="mt-12 max-w-xl mx-auto">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="contact-name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</label>
                    <input
                        type="text"
                        name="name"
                        id="contact-name"
                        autoComplete="name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        placeholder="Your Name"
                    />
                </div>
                <div>
                    <label htmlFor="contact-email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email Address</label>
                    <input
                        type="email"
                        name="email"
                        id="contact-email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        placeholder="you@example.com"
                    />
                </div>
                <div>
                    <label htmlFor="contact-message" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Message</label>
                    <textarea
                        name="message"
                        id="contact-message"
                        rows={4}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        placeholder="How can we help you?"
                    ></textarea>
                </div>
                <div>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full inline-flex justify-center py-3 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Sending...
                            </>
                        ) : 'Send Message'}
                    </button>
                </div>
                {isSuccess && (
                    <p className="text-center text-green-600 dark:text-green-400 mt-4">
                        Your message has been sent successfully! We'll get back to you soon.
                    </p>
                )}
            </form>
        </div>
      </div>
    </section>
  );
};

export default NeedHelp;
