import { useNavigate } from 'react-router-dom'
import { useLanguage } from '../contexts/LanguageContext'
import { useAuth } from '../contexts/AuthContext'
import { Button } from '../components/ui/button'
import { Music, Sparkles, Heart, TrendingUp } from 'lucide-react'
import logo from '../assets/logo.png'

const Home = () => {
  const { t } = useLanguage()
  const { user } = useAuth()
  const navigate = useNavigate()

  const handleStartTrial = () => {
    if (user) {
      navigate('/pricing')
    } else {
      navigate('/signup')
    }
  }

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Hero Section */}
      <div className="text-center mb-20">
        <div className="flex justify-center mb-8">
          <img src={logo} alt="Anna & Josef Music" className="h-32 object-contain animate-fade-in" />
        </div>
        <h1 className="text-5xl md:text-7xl font-bold text-[#d4af37] mb-4 animate-fade-in">
          {t('heroTitle')}
        </h1>
        <p className="text-2xl md:text-3xl text-[#f0d98e] mb-6 animate-fade-in" style={{animationDelay: '0.1s'}}>
          {t('heroSubtitle')}
        </p>
        <p className="text-lg text-[#d4af37]/80 mb-8 max-w-2xl mx-auto animate-fade-in" style={{animationDelay: '0.2s'}}>
          {t('heroDescription')}
        </p>
        <Button 
          size="lg"
          onClick={handleStartTrial}
          className="bg-[#d4af37] text-[#1a4d2e] hover:bg-[#f0d98e] font-bold text-lg px-8 py-6 animate-fade-in"
          style={{animationDelay: '0.3s'}}
        >
          {t('startFreeTrial')}
        </Button>
      </div>

      {/* Features Section */}
      <div className="grid md:grid-cols-3 gap-8 mb-20">
        <div className="bg-[#1a4d2e]/50 backdrop-blur-sm border border-[#d4af37]/20 rounded-lg p-8 text-center hover:border-[#d4af37]/40 transition-all hover:scale-105">
          <div className="flex justify-center mb-4">
            <div className="bg-[#d4af37]/20 p-4 rounded-full">
              <Sparkles className="h-8 w-8 text-[#d4af37]" />
            </div>
          </div>
          <h3 className="text-xl font-bold text-[#d4af37] mb-3">{t('christianMusic')}</h3>
          <p className="text-[#d4af37]/70">
            {t('christianMusicDesc')}
          </p>
        </div>

        <div className="bg-[#1a4d2e]/50 backdrop-blur-sm border border-[#d4af37]/20 rounded-lg p-8 text-center hover:border-[#d4af37]/40 transition-all hover:scale-105">
          <div className="flex justify-center mb-4">
            <div className="bg-[#d4af37]/20 p-4 rounded-full">
              <Heart className="h-8 w-8 text-[#d4af37]" />
            </div>
          </div>
          <h3 className="text-xl font-bold text-[#d4af37] mb-3">{t('caregiverMusic')}</h3>
          <p className="text-[#d4af37]/70">
            {t('caregiverMusicDesc')}
          </p>
        </div>

        <div className="bg-[#1a4d2e]/50 backdrop-blur-sm border border-[#d4af37]/20 rounded-lg p-8 text-center hover:border-[#d4af37]/40 transition-all hover:scale-105">
          <div className="flex justify-center mb-4">
            <div className="bg-[#d4af37]/20 p-4 rounded-full">
              <TrendingUp className="h-8 w-8 text-[#d4af37]" />
            </div>
          </div>
          <h3 className="text-xl font-bold text-[#d4af37] mb-3">{t('motivationalMusic')}</h3>
          <p className="text-[#d4af37]/70">
            {t('motivationalMusicDesc')}
          </p>
        </div>
      </div>

      {/* Call to Action */}
      <div className="bg-gradient-to-r from-[#d4af37]/20 to-[#f0d98e]/20 border border-[#d4af37]/30 rounded-lg p-12 text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-[#d4af37] mb-4">
          Start Your Musical Journey Today
        </h2>
        <p className="text-lg text-[#d4af37]/80 mb-6 max-w-2xl mx-auto">
          Join thousands of listeners who have discovered the transformative power of our music collection.
        </p>
        <Button 
          size="lg"
          onClick={() => navigate('/music')}
          className="bg-[#d4af37] text-[#1a4d2e] hover:bg-[#f0d98e] font-bold text-lg px-8 py-6"
        >
          <Music className="h-5 w-5 mr-2" />
          Explore Music
        </Button>
      </div>
    </div>
  )
}

export default Home
