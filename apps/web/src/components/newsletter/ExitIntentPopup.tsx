'use client';

import { useEffect, useState } from 'react';
import NewsletterSignup from './NewsletterSignup';

interface ExitIntentPopupProps {
  delay?: number; // milliseconds before showing
  showOnExit?: boolean;
}

export default function ExitIntentPopup({ delay = 5000, showOnExit = true }: ExitIntentPopupProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [hasShown, setHasShown] = useState(false);

  useEffect(() => {
    // Check if user has already seen the popup
    const seen = localStorage.getItem('newsletter-popup-seen');
    if (seen) {
      setHasShown(true);
      return;
    }

    // Show after delay
    const timer = setTimeout(() => {
      if (!hasShown) {
        setIsVisible(true);
      }
    }, delay);

    // Exit intent detection
    const handleMouseLeave = (e: MouseEvent) => {
      if (showOnExit && !hasShown && e.clientY <= 0) {
        setIsVisible(true);
      }
    };

    if (showOnExit) {
      document.addEventListener('mouseleave', handleMouseLeave);
    }

    return () => {
      clearTimeout(timer);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [delay, showOnExit, hasShown]);

  const handleClose = () => {
    setIsVisible(false);
    setHasShown(true);
    localStorage.setItem('newsletter-popup-seen', 'true');
  };

  if (!isVisible || hasShown) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 p-6 relative animate-in fade-in zoom-in duration-300">
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition"
          aria-label="Close"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        <div className="text-center mb-6">
          <div className="text-4xl mb-3">📬</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Don't Miss Out!
          </h2>
          <p className="text-gray-600">
            Get the latest articles and updates delivered straight to your inbox.
          </p>
        </div>

        <NewsletterSignup inline />

        <p className="text-xs text-gray-500 text-center mt-4">
          We respect your privacy. Unsubscribe at any time.
        </p>
      </div>
    </div>
  );
}
