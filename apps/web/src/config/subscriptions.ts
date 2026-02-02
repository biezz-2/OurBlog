export const PLANS = {
  FREE: {
    name: 'Free',
    slug: 'free',
    quota: {
      posts: 5,
      storage: 100 * 1024 * 1024, // 100MB
    },
    price: {
      amount: 0,
      priceIds: {
        test: '',
        production: '',
      },
    },
  },
  PRO: {
    name: 'Pro',
    slug: 'pro',
    quota: {
      posts: 100,
      storage: 1 * 1024 * 1024 * 1024, // 1GB
    },
    price: {
      amount: 29,
      priceIds: {
        test: 'price_1ProTest', // Replace with real ID
        production: 'price_1ProProd',
      },
    },
  },
  ENTERPRISE: {
    name: 'Enterprise',
    slug: 'enterprise',
    quota: {
      posts: 1000,
      storage: 10 * 1024 * 1024 * 1024, // 10GB
    },
    price: {
      amount: 99,
      priceIds: {
        test: 'price_1EntTest',
        production: 'price_1EntProd',
      },
    },
  },
}

export function getPlanFromPriceId(priceId: string) {
  const env = process.env.NODE_ENV === 'production' ? 'production' : 'test'
  
  if (priceId === PLANS.PRO.price.priceIds[env]) return 'PRO'
  if (priceId === PLANS.ENTERPRISE.price.priceIds[env]) return 'ENTERPRISE'
  return 'FREE'
}
