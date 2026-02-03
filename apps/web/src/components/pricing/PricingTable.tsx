'use client';

interface PricingPlan {
  name: string;
  price: string;
  period: string;
  features: string[];
  highlighted?: boolean;
  stripePriceId?: string;
}

const plans: PricingPlan[] = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    features: [
      'Up to 5 blog posts',
      'Basic analytics',
      'Community support',
      'Standard templates',
    ],
  },
  {
    name: 'Pro',
    price: '$19',
    period: 'per month',
    highlighted: true,
    stripePriceId: 'price_pro_monthly',
    features: [
      'Unlimited blog posts',
      'Advanced analytics',
      'Priority support',
      'Custom domain',
      'Remove branding',
      'Premium templates',
      'Newsletter access',
    ],
  },
  {
    name: 'Enterprise',
    price: '$49',
    period: 'per month',
    stripePriceId: 'price_enterprise_monthly',
    features: [
      'Everything in Pro',
      'Advanced monetization',
      'Multi-author',
      'API access',
      'White-label',
      'Dedicated support',
    ],
  },
];

export default function PricingTable() {
  const handleSelectPlan = async (plan: PricingPlan) => {
    if (plan.name === 'Free') {
      // Redirect to signup
      window.location.href = '/signup';
      return;
    }

    // TODO: Integrate with Stripe Checkout
    alert(`Redirecting to checkout for ${plan.name} plan...`);
    
    // Example Stripe checkout flow:
    // const response = await fetch('/api/checkout', {
    //   method: 'POST',
    //   body: JSON.stringify({ priceId: plan.stripePriceId }),
    // });
    // const { url } = await response.json();
    // window.location.href = url;
  };

  return (
    <div className="pricing-table py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Choose Your Plan
          </h2>
          <p className="text-xl text-gray-600">
            Start free, upgrade when you need more power
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`
                relative rounded-2xl p-8 border-2 transition-all duration-300 hover:shadow-xl
                ${
                  plan.highlighted
                    ? 'border-blue-500 bg-blue-50 shadow-lg scale-105'
                    : 'border-gray-200 bg-white'
                }
              `}
            >
              {plan.highlighted && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {plan.name}
                </h3>
                <div className="flex items-baseline justify-center">
                  <span className="text-5xl font-bold text-gray-900">
                    {plan.price}
                  </span>
                  <span className="text-gray-500 ml-2">/ {plan.period}</span>
                </div>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start">
                    <svg
                      className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleSelectPlan(plan)}
                className={`
                  w-full py-3 px-6 rounded-lg font-semibold transition
                  ${
                    plan.highlighted
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-900'
                  }
                `}
              >
                {plan.name === 'Free' ? 'Get Started' : 'Subscribe'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
