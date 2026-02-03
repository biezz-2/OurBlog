'use client';

import React from 'react';
import { useEffect } from 'react';

interface AnalyticsTrackerProps {
  postId?: string;
  path: string;
}

/**
 * Client-side Analytics Tracker
 * Automatically tracks page views when component mounts
 */
export function AnalyticsTracker({ postId, path }: AnalyticsTrackerProps) {
  useEffect(() => {
    // Track page view
    const trackView = async () => {
      try {
        // Get browser and device info
        const userAgent = navigator.userAgent;
        const device = /Mobile|Android|iP(hone|od|ad)/.test(userAgent) ? 'mobile' : 'desktop';
        const browser = getBrowserName(userAgent);

        await fetch('/api/v1/analytics/track', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            post_id: postId,
            path,
            device,
            browser,
          }),
        });
      } catch (error) {
        // Silently fail - analytics shouldn't break the app
        console.error('Analytics tracking failed:', error);
      }
    };

    trackView();
  }, [postId, path]);

  return null; // This component doesn't render anything
}

function getBrowserName(userAgent: string): string {
  if (userAgent.includes('Firefox')) return 'Firefox';
  if (userAgent.includes('Chrome')) return 'Chrome';
  if (userAgent.includes('Safari')) return 'Safari';
  if (userAgent.includes('Edge')) return 'Edge';
  if (userAgent.includes('Opera')) return 'Opera';
  return 'Other';
}
