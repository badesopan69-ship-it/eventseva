import React from 'react';
import { SocialLinks } from '../constants';

type SocialLinkPlatform = keyof SocialLinks;

const FacebookIcon = () => (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" />
    </svg>
);

const InstagramIcon = () => (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
);

const TwitterIcon = () => (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z" />
    </svg>
);

const LinkedInIcon = () => (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM6 9H2v12h4z" />
        <circle cx="4" cy="4" r="2" />
    </svg>
);

const socialIcons: { [key in SocialLinkPlatform]: React.ReactNode } = {
    facebook: <FacebookIcon />,
    instagram: <InstagramIcon />,
    twitter: <TwitterIcon />,
    linkedin: <LinkedInIcon />,
};

interface FooterProps {
  onAdminClick: () => void;
  socialLinks: SocialLinks;
}

const Footer: React.FC<FooterProps> = ({ onAdminClick, socialLinks }) => {
  return (
    <footer className="border-t bg-gray-50 dark:border-gray-700 dark:bg-gray-800">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-gray-500 dark:text-gray-400">
        <div className="flex justify-center space-x-6 mb-4">
            {(Object.keys(socialLinks) as Array<SocialLinkPlatform>).map((key) => (
                <a
                    key={key}
                    href={socialLinks[key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-primary transition-colors"
                    aria-label={`Visit our ${key} page`}
                >
                    {socialIcons[key]}
                </a>
            ))}
        </div>
        <p className="text-sm">&copy; {new Date().getFullYear()} EventSeva. All Right Reserved. A serv Parmar</p>
        <div className="mt-4">
            <a href="#" onClick={(e) => { e.preventDefault(); onAdminClick(); }} className="text-sm hover:text-primary hover:underline">Admin Panel</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
