import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLanguage } from '../contexts/LanguageContext'
import { supabase } from '../lib/supabase'
import { Search, X, Music } from 'lucide-react'
import { Input } from './ui/input'

export default function GlobalSearch() {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { t } = useLanguage()

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Open search with Ctrl+K or Cmd+K
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setIsOpen(true)
      }
      // Close with Escape
      if (e.key === 'Escape') {
        setIsOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    if (query.length > 0) {
      searchTracks()
    } else {
      setResults([])
    }
  }, [query])

  const searchTracks = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('tracks')
        .select('*')
        .or(`title.ilike.%${query}%,artist.ilike.%${query}%,category.ilike.%${query}%,description.ilike.%${query}%`)
        .limit(10)

      if (data) {
        setResults(data)
      }
    } catch (error) {
      console.error('Search error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleResultClick = (track) => {
    setIsOpen(false)
    setQuery('')
    navigate('/music', { state: { selectedTrack: track } })
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 px-4 py-2 bg-[#1a4d2e]/50 border border-[#d4af37]/20 rounded-lg text-[#d4af37] hover:border-[#d4af37]/40 transition-all"
      >
        <Search className="h-4 w-4" />
        <span className="hidden md:inline">Search music...</span>
        <kbd className="hidden md:inline px-2 py-1 text-xs bg-[#0d2818] border border-[#d4af37]/20 rounded">
          Ctrl+K
        </kbd>
      </button>
    )
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
        onClick={() => setIsOpen(false)}
      />

      {/* Search Modal */}
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
        <div className="bg-[#1a4d2e] border border-[#d4af37]/20 rounded-lg w-full max-w-2xl shadow-2xl">
          {/* Search Input */}
          <div className="flex items-center gap-3 p-4 border-b border-[#d4af37]/20">
            <Search className="h-5 w-5 text-[#d4af37]" />
            <Input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for tracks, artists, categories..."
              className="flex-1 bg-transparent border-none text-[#d4af37] placeholder:text-[#d4af37]/50 focus:ring-0"
            />
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-[#d4af37]/10 rounded"
            >
              <X className="h-5 w-5 text-[#d4af37]" />
            </button>
          </div>

          {/* Search Results */}
          <div className="max-h-96 overflow-y-auto">
            {loading && (
              <div className="p-8 text-center text-[#d4af37]/70">
                Searching...
              </div>
            )}

            {!loading && query && results.length === 0 && (
              <div className="p-8 text-center">
                <Music className="h-12 w-12 text-[#d4af37]/30 mx-auto mb-3" />
                <p className="text-[#d4af37]/70">No results found for "{query}"</p>
              </div>
            )}

            {!loading && results.length > 0 && (
              <div className="py-2">
                {results.map((track) => (
                  <button
                    key={track.id}
                    onClick={() => handleResultClick(track)}
                    className="w-full flex items-center gap-4 p-4 hover:bg-[#d4af37]/10 transition-colors text-left"
                  >
                    <img
                      src={track.cover_image_url || '/image.png'}
                      alt={track.title}
                      className="w-12 h-12 rounded object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[#d4af37] font-medium truncate">{track.title}</p>
                      <p className="text-[#d4af37]/70 text-sm truncate">{track.artist}</p>
                    </div>
                    <span className="text-xs text-[#d4af37]/50 bg-[#d4af37]/10 px-2 py-1 rounded">
                      {track.category}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {!query && (
              <div className="p-8 text-center text-[#d4af37]/50 text-sm">
                <p>Start typing to search...</p>
                <p className="mt-2">Search by title, artist, or category</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-3 border-t border-[#d4af37]/20 flex items-center justify-between text-xs text-[#d4af37]/50">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <kbd className="px-2 py-1 bg-[#0d2818] border border-[#d4af37]/20 rounded">↑</kbd>
                <kbd className="px-2 py-1 bg-[#0d2818] border border-[#d4af37]/20 rounded">↓</kbd>
                to navigate
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-2 py-1 bg-[#0d2818] border border-[#d4af37]/20 rounded">Enter</kbd>
                to select
              </span>
            </div>
            <span className="flex items-center gap-1">
              <kbd className="px-2 py-1 bg-[#0d2818] border border-[#d4af37]/20 rounded">Esc</kbd>
              to close
            </span>
          </div>
        </div>
      </div>
    </>
  )
}
