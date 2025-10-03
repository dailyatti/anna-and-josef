import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useLanguage } from '../contexts/LanguageContext'
import { supabase } from '../lib/supabase'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card'
import { Check, Loader2 } from 'lucide-react'
import { STRIPE_PRICES } from '../lib/stripe'

const Pricing = () => {
  const { user, subscription } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState(null)

  const plans = [
    {
      id: 'monthly',
      name: t('monthly'),
      price: '$2.99',
      period: t('perMonth'),
      priceId: STRIPE_PRICES.monthly,
      features: [
        t('unlimitedAccess'),
        t('highQuality'),
        t('offlineListening'),
        t('noAds'),
      ],
    },
    {
      id: 'yearly',
      name: t('yearly'),
      price: '$24.99',
      period: t('perYear'),
      priceId: STRIPE_PRICES.yearly,
      features: [
        t('unlimitedAccess'),
        t('highQuality'),
        t('offlineListening'),
        t('noAds'),
        'Save 30%',
      ],
      popular: true,
    },
  ]

  const handleSubscribe = async (plan) => {
    if (!user) {
      navigate('/login')
      return
    }

    setLoading(true)
    setSelectedPlan(plan.id)

    try {
      // Create or get customer
      let customerId
      const { data: existingCustomer } = await supabase
        .from('stripe_customers')
        .select('customer_id')
        .eq('user_id', user.id)
        .single()

      if (existingCustomer) {
        customerId = existingCustomer.customer_id
      } else {
        // Create customer via Stripe API
        const response = await fetch('/api/create-customer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: user.email,
            userId: user.id,
          }),
        })
        const data = await response.json()
        customerId = data.customerId
      }

      // Create checkout session
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          priceId: plan.priceId,
          customerId: customerId,
          userId: user.id,
        }),
      })

      const { url } = await response.json()
      if (url) {
        window.location.href = url
      }
    } catch (error) {
      console.error('Error creating checkout session:', error)
      alert('Error starting subscription. Please try again.')
    } finally {
      setLoading(false)
      setSelectedPlan(null)
    }
  }

  const isCurrentPlan = (planId) => {
    if (!subscription) return false
    return subscription.price_id === STRIPE_PRICES[planId]
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-[#d4af37] mb-4">
          {t('pricingTitle')}
        </h1>
        <p className="text-lg text-[#d4af37]/80">
          {t('pricingSubtitle')}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {plans.map((plan) => (
          <Card
            key={plan.id}
            className={`bg-[#1a4d2e]/50 backdrop-blur-sm border-2 transition-all hover:scale-105 ${
              plan.popular
                ? 'border-[#d4af37] shadow-lg shadow-[#d4af37]/20'
                : 'border-[#d4af37]/20'
            }`}
          >
            <CardHeader>
              {plan.popular && (
                <div className="bg-[#d4af37] text-[#1a4d2e] text-sm font-bold px-3 py-1 rounded-full w-fit mb-2">
                  POPULAR
                </div>
              )}
              <CardTitle className="text-2xl text-[#d4af37]">{plan.name}</CardTitle>
              <CardDescription className="text-[#d4af37]/70">
                <span className="text-4xl font-bold text-[#d4af37]">{plan.price}</span>
                <span className="text-lg">{plan.period}</span>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-center text-[#d4af37]/80">
                    <Check className="h-5 w-5 text-[#d4af37] mr-2 flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <Button
                className={`w-full font-bold ${
                  isCurrentPlan(plan.id)
                    ? 'bg-[#d4af37]/50 text-[#1a4d2e] cursor-not-allowed'
                    : 'bg-[#d4af37] text-[#1a4d2e] hover:bg-[#f0d98e]'
                }`}
                onClick={() => handleSubscribe(plan)}
                disabled={loading || isCurrentPlan(plan.id)}
              >
                {loading && selectedPlan === plan.id ? (
                  <>
                    <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : isCurrentPlan(plan.id) ? (
                  t('currentPlan')
                ) : (
                  t('subscribe')
                )}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Free Trial Notice */}
      <div className="mt-12 text-center">
        <div className="bg-[#d4af37]/10 border border-[#d4af37]/30 rounded-lg p-6 max-w-2xl mx-auto">
          <h3 className="text-xl font-bold text-[#d4af37] mb-2">3-Day Free Trial</h3>
          <p className="text-[#d4af37]/80">
            All new subscriptions include a 3-day free trial. You won't be charged until the trial period ends.
            Cancel anytime during the trial period at no cost.
          </p>
        </div>
      </div>
    </div>
  )
}

export default Pricing
