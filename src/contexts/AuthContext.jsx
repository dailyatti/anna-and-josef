import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [subscription, setSubscription] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      if (session?.user) {
        checkSubscription(session.user.id)
        checkAdmin(session.user.email)
      }
      setLoading(false)
    })

    // Listen for auth changes
    const {
      data: { subscription: authListener },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      if (session?.user) {
        checkSubscription(session.user.id)
        checkAdmin(session.user.email)
      } else {
        setSubscription(null)
        setIsAdmin(false)
      }
    })

    return () => {
      authListener?.unsubscribe()
    }
  }, [])

  const checkSubscription = async (userId) => {
    try {
      // Get customer ID
      const { data: customerData } = await supabase
        .from('stripe_customers')
        .select('customer_id')
        .eq('user_id', userId)
        .single()

      if (customerData) {
        // Get subscription
        const { data: subscriptionData } = await supabase
          .from('stripe_subscriptions')
          .select('*')
          .eq('customer_id', customerData.customer_id)
          .order('created_at', { ascending: false })
          .limit(1)
          .single()

        if (subscriptionData) {
          // Check if subscription is active or in trial
          const now = Math.floor(Date.now() / 1000)
          const isActive = ['active', 'trialing'].includes(subscriptionData.status)
          const isInPeriod = now <= subscriptionData.current_period_end
          
          setSubscription(isActive && isInPeriod ? subscriptionData : null)
        }
      }
    } catch (error) {
      console.error('Error checking subscription:', error)
    }
  }

  const checkAdmin = async (email) => {
    try {
      const { data } = await supabase
        .from('admin_users')
        .select('email')
        .eq('email', email)
        .single()

      setIsAdmin(!!data)
      
      // Grant lifetime subscription to admin user
      if (data && email === 'dailyatti.jns@gmail.com') {
        setSubscription({
          status: 'active',
          current_period_end: 4102444800, // Year 2099
          subscription_id: 'admin_lifetime',
          customer_id: 'admin_lifetime'
        })
      }
    } catch (error) {
      setIsAdmin(false)
    }
  }

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    return { data, error }
  }

  const signUp = async (email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })
    return { data, error }
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    return { error }
  }

  const hasActiveSubscription = () => {
    return !!subscription
  }

  const value = {
    user,
    session,
    loading,
    subscription,
    isAdmin,
    signIn,
    signUp,
    signOut,
    hasActiveSubscription,
    checkSubscription,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
