import { loadStripe } from '@stripe/stripe-js'

export const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_live_849prPFcL6jmB33NJC2iklQ8')

export const STRIPE_PRICES = {
  monthly: import.meta.env.VITE_STRIPE_MONTHLY_PRICE || 'price_1SDrD2A3bAisPJoEqjeNHsK7',
  yearly: import.meta.env.VITE_STRIPE_YEARLY_PRICE || 'price_1SDrEKA3bAisPJoEgQLcARgF'
}
