'use client';

import { useEffect, useState } from 'react';

interface AdData {
  id: number;
  type: 'IMAGE' | 'CODE' | 'ADSENSE';
  content?: string;
  image_url?: string;
  destination_url?: string;
  name: string;
}

interface AdUnitProps {
  zone: string;
  className?: string;
}

export default function AdUnit({ zone, className = '' }: AdUnitProps) {
  const [ad, setAd] = useState<AdData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAd();
  }, [zone]);

  const fetchAd = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/v1/ads/zones/${zone}`
      );
      
      if (response.ok) {
        const data = await response.json();
        setAd(data);
      }
    } catch (error) {
      console.error('Failed to fetch ad:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClick = async () => {
    if (!ad) return;

    try {
      await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/v1/ads/${ad.id}/click`,
        { method: 'POST' }
      );

      if (ad.destination_url) {
        window.open(ad.destination_url, '_blank');
      }
    } catch (error) {
      console.error('Failed to track ad click:', error);
    }
  };

  if (loading) {
    return (
      <div className={`ad-unit-skeleton ${className}`}>
        <div className="animate-pulse bg-gray-200 h-24 rounded" />
      </div>
    );
  }

  if (!ad) return null;

  return (
    <div className={`ad-unit ${className}`} data-ad-id={ad.id}>
      {ad.type === 'IMAGE' && ad.image_url && (
        <div onClick={handleClick} className="cursor-pointer">
          <img
            src={ad.image_url}
            alt={ad.name}
            className="w-full h-auto"
            loading="lazy"
          />
        </div>
      )}

      {ad.type === 'CODE' && ad.content && (
        <div
          dangerouslySetInnerHTML={{ __html: ad.content }}
          onClick={handleClick}
        />
      )}

      {ad.type === 'ADSENSE' && ad.content && (
        <div className="adsense-container">
          <div dangerouslySetInnerHTML={{ __html: ad.content }} />
        </div>
      )}
    </div>
  );
}
