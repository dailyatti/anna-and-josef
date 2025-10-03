import { Outlet, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useLanguage } from '../contexts/LanguageContext'
import { Button } from './ui/button'
import { Music, LogOut, User, Globe } from 'lucide-react'
import logo from '../assets/logo.png'
import GlobalSearch from './GlobalSearch'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu'

const Layout = () => {
  const { user, signOut, isAdmin } = useAuth()
  const { language, changeLanguage, t } = useLanguage()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#1a4d2e] to-[#0d2818]">
      {/* Navigation */}
      <nav className="bg-[#1a4d2e]/80 backdrop-blur-sm border-b border-[#d4af37]/20 sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-3">
              <img src={logo} alt="Anna & Josef Music" className="h-12 object-contain" />
            </Link>

            {/* Navigation Links */}
            <div className="hidden md:flex items-center space-x-8">
              <Link to="/" className="text-[#d4af37] hover:text-[#f0d98e] transition-colors font-medium">
                {t('home')}
              </Link>
              <Link to="/music" className="text-[#d4af37] hover:text-[#f0d98e] transition-colors font-medium">
                {t('music')}
              </Link>
              <Link to="/pricing" className="text-[#d4af37] hover:text-[#f0d98e] transition-colors font-medium">
                {t('pricing')}
              </Link>
              {isAdmin && (
                <Link to="/admin" className="text-[#d4af37] hover:text-[#f0d98e] transition-colors font-medium">
                  {t('admin')}
                </Link>
              )}
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center space-x-4">
              {/* Global Search */}
              <GlobalSearch />
              
              {/* Language Selector */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-[#d4af37] hover:text-[#f0d98e] hover:bg-[#d4af37]/10">
                    <Globe className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-[#1a4d2e] border-[#d4af37]/20">
                  <DropdownMenuItem 
                    onClick={() => changeLanguage('en')}
                    className={`text-[#d4af37] hover:bg-[#d4af37]/10 cursor-pointer ${language === 'en' ? 'bg-[#d4af37]/20' : ''}`}
                  >
                    English
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => changeLanguage('de')}
                    className={`text-[#d4af37] hover:bg-[#d4af37]/10 cursor-pointer ${language === 'de' ? 'bg-[#d4af37]/20' : ''}`}
                  >
                    Deutsch
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => changeLanguage('hu')}
                    className={`text-[#d4af37] hover:bg-[#d4af37]/10 cursor-pointer ${language === 'hu' ? 'bg-[#d4af37]/20' : ''}`}
                  >
                    Magyar
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-[#d4af37] hover:text-[#f0d98e] hover:bg-[#d4af37]/10">
                      <User className="h-5 w-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="bg-[#1a4d2e] border-[#d4af37]/20">
                    <DropdownMenuItem 
                      onClick={handleSignOut}
                      className="text-[#d4af37] hover:bg-[#d4af37]/10 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      {t('logout')}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex items-center space-x-2">
                  <Button 
                    variant="ghost" 
                    onClick={() => navigate('/login')}
                    className="text-[#d4af37] hover:text-[#f0d98e] hover:bg-[#d4af37]/10"
                  >
                    {t('login')}
                  </Button>
                  <Button 
                    onClick={() => navigate('/signup')}
                    className="bg-[#d4af37] text-[#1a4d2e] hover:bg-[#f0d98e] font-semibold"
                  >
                    {t('signup')}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-[#0d2818] border-t border-[#d4af37]/20 py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <Music className="h-5 w-5 text-[#d4af37]" />
              <span className="text-[#d4af37] font-medium">Anna & Josef Music</span>
            </div>
            <div className="text-[#d4af37]/70 text-sm">
              © 2025 Anna & Josef Music. {t('allRightsReserved')}
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Layout
