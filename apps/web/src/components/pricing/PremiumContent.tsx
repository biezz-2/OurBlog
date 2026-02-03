'use client';

import { useEffect, useState } from 'react';

interface PremiumContentProps {
  children: React.ReactNode;
  requiresPlan?: 'pro' | 'enterprise';
  previewLines?: number;
}

export default function PremiumContent({
  children,
  requiresPlan = 'pro',
  previewLines = 3,
}: PremiumContentProps) {
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [userPlan, setUserPlan] = useState<string | null>(null);

  useEffect(() => {
    // TODO: Check user subscription status from API or context
    // For now, check localStorage for demo
    const plan = localStorage.getItem('userPlan');
    setUserPlan(plan);

    if (plan === 'pro' || plan === 'enterprise') {
      setIsSubscribed(true);
    }
  }, []);

  if (isSubscribed && userPlan) {
    // Full access - render content
    return <>{children}</>;
  }

  // Paywall - show preview and upgrade prompt
  return (
    <div className="premium-content-wrapper relative">
      <div
        className="premium-preview overflow-hidden relative"
        style={{ maxHeight: `${previewLines * 1.5}rem` }}
      >
        <div className="blur-sm pointer-events-none">{children}</div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/50 to-white" />
      </div>

      <div className="premium-paywall bg-white border-2 border-blue-200 rounded-xl p-8 mt-4 text-center shadow-lg">
        <div className="text-4xl mb-4">🔒</div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">
          Premium Content
        </h3>
        <p className="text-gray-600 mb-6">
          This content is available to{' '}
          <span className="font-semibold capitalize">{requiresPlan}</span>{' '}
          subscribers and above.
        </p>

        <div className="flex gap-4 justify-center">
          <a
            href="/pricing"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition"
          >
            Upgrade to {requiresPlan === 'pro' ? 'Pro' : 'Enterprise'}
          </a>
          <a
            href="/login"
            className="bg-gray-200 hover:bg-gray-300 text-gray-900 font-semibold py-3 px-6 rounded-lg transition"
          >
            Sign In
          </a>
        </div>
      </div>
    </div>
  );
}
