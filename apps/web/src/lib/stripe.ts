import Stripe from 'stripe'

// Fallback to avoid build crash if env var is missing during build time
const STRIPE_KEY = process.env.STRIPE_SECRET_KEY || 'sk_test_mock'

export const stripe = new Stripe(STRIPE_KEY, {
  apiVersion: '2024-06-20' as any,
  typescript: true,
})
