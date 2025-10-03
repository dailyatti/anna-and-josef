import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useLanguage } from '../contexts/LanguageContext'
import { supabase } from '../lib/supabase'
import { Button } from '../components/ui/button'
import { Card, CardContent } from '../components/ui/card'
import { Play, Pause, SkipForward, SkipBack, Lock } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const Music = () => {
  const { user, hasActiveSubscription } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [tracks, setTracks] = useState([])
  const [currentTrack, setCurrentTrack] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const audioRef = useRef(null)

  useEffect(() => {
    fetchTracks()
  }, [])

  const fetchTracks = async () => {
    try {
      const { data, error } = await supabase
        .from('tracks')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setTracks(data || [])
    } catch (error) {
      console.error('Error fetching tracks:', error)
    }
  }

  const handlePlayPause = (track) => {
    if (!hasActiveSubscription()) {
      navigate('/pricing')
      return
    }

    if (currentTrack?.id === track.id) {
      if (isPlaying) {
        audioRef.current?.pause()
        setIsPlaying(false)
      } else {
        audioRef.current?.play()
        setIsPlaying(true)
      }
    } else {
      setCurrentTrack(track)
      setIsPlaying(true)
      setTimeout(() => {
        audioRef.current?.play()
      }, 100)
    }
  }

  const handleNext = () => {
    if (!tracks.length) return
    const currentIndex = tracks.findIndex(t => t.id === currentTrack?.id)
    const nextIndex = (currentIndex + 1) % tracks.length
    handlePlayPause(tracks[nextIndex])
  }

  const handlePrevious = () => {
    if (!tracks.length) return
    const currentIndex = tracks.findIndex(t => t.id === currentTrack?.id)
    const prevIndex = currentIndex <= 0 ? tracks.length - 1 : currentIndex - 1
    handlePlayPause(tracks[prevIndex])
  }

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime)
    }
  }

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration)
    }
  }

  const handleSeek = (e) => {
    const seekTime = (e.target.value / 100) * duration
    if (audioRef.current) {
      audioRef.current.currentTime = seekTime
      setCurrentTime(seekTime)
    }
  }

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00'
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const groupedTracks = tracks.reduce((acc, track) => {
    const category = track.category || track.genre || 'Other'
    if (!acc[category]) acc[category] = []
    acc[category].push(track)
    return acc
  }, {})

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl md:text-5xl font-bold text-[#d4af37] mb-8 text-center">
        {t('music')}
      </h1>

      {!hasActiveSubscription() && (
        <div className="bg-[#d4af37]/20 border border-[#d4af37]/40 rounded-lg p-6 mb-8 text-center">
          <Lock className="h-12 w-12 text-[#d4af37] mx-auto mb-4" />
          <h3 className="text-xl font-bold text-[#d4af37] mb-2">
            {t('subscriptionRequired')}
          </h3>
          <p className="text-[#d4af37]/80 mb-4">
            Subscribe now to unlock unlimited access to all tracks with a 3-day free trial.
          </p>
          <Button 
            onClick={() => navigate('/pricing')}
            className="bg-[#d4af37] text-[#1a4d2e] hover:bg-[#f0d98e] font-bold"
          >
            {t('startFreeTrial')}
          </Button>
        </div>
      )}

      {/* Track Categories */}
      {Object.entries(groupedTracks).map(([category, categoryTracks]) => (
        <div key={category} className="mb-12">
          <h2 className="text-2xl font-bold text-[#d4af37] mb-4">{category}</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categoryTracks.map((track) => (
              <Card 
                key={track.id} 
                className="bg-[#1a4d2e]/50 backdrop-blur-sm border-[#d4af37]/20 hover:border-[#d4af37]/40 transition-all hover:scale-105 cursor-pointer"
                onClick={() => handlePlayPause(track)}
              >
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      {track.cover_image_url ? (
                        <img 
                          src={track.cover_image_url} 
                          alt={track.title}
                          className="w-20 h-20 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="w-20 h-20 rounded-lg bg-[#d4af37]/20 flex items-center justify-center">
                          <Play className="h-8 w-8 text-[#d4af37]" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-bold text-[#d4af37] mb-1 truncate">
                        {track.title}
                      </h3>
                      <p className="text-[#d4af37]/70 text-sm mb-2 truncate">
                        {track.artist}
                      </p>
                      {track.description && (
                        <p className="text-[#d4af37]/60 text-xs line-clamp-2">
                          {track.description}
                        </p>
                      )}
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="flex-shrink-0 text-[#d4af37] hover:text-[#f0d98e] hover:bg-[#d4af37]/10"
                      onClick={(e) => {
                        e.stopPropagation()
                        handlePlayPause(track)
                      }}
                    >
                      {currentTrack?.id === track.id && isPlaying ? (
                        <Pause className="h-6 w-6" />
                      ) : (
                        <Play className="h-6 w-6" />
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}

      {tracks.length === 0 && (
        <div className="text-center py-12">
          <p className="text-[#d4af37]/70 text-lg">No tracks available yet.</p>
        </div>
      )}

      {/* Audio Player */}
      {currentTrack && (
        <>
          <audio
            ref={audioRef}
            src={currentTrack.audio_url}
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onEnded={handleNext}
          />

          {/* Fixed Player Bar */}
          <div className="fixed bottom-0 left-0 right-0 bg-[#0d2818] border-t border-[#d4af37]/20 p-4 z-50">
            <div className="container mx-auto">
              <div className="flex items-center space-x-4">
                {/* Track Info */}
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  {currentTrack.cover_image_url ? (
                    <img 
                      src={currentTrack.cover_image_url} 
                      alt={currentTrack.title}
                      className="w-12 h-12 rounded object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded bg-[#d4af37]/20 flex items-center justify-center">
                      <Play className="h-6 w-6 text-[#d4af37]" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-[#d4af37] font-medium truncate">{currentTrack.title}</p>
                    <p className="text-[#d4af37]/70 text-sm truncate">{currentTrack.artist}</p>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex items-center space-x-2">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={handlePrevious}
                    className="text-[#d4af37] hover:text-[#f0d98e] hover:bg-[#d4af37]/10"
                  >
                    <SkipBack className="h-5 w-5" />
                  </Button>
                  <Button
                    size="icon"
                    onClick={() => handlePlayPause(currentTrack)}
                    className="bg-[#d4af37] text-[#1a4d2e] hover:bg-[#f0d98e]"
                  >
                    {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={handleNext}
                    className="text-[#d4af37] hover:text-[#f0d98e] hover:bg-[#d4af37]/10"
                  >
                    <SkipForward className="h-5 w-5" />
                  </Button>
                </div>

                {/* Progress Bar */}
                <div className="flex items-center space-x-2 flex-1">
                  <span className="text-[#d4af37] text-sm">{formatTime(currentTime)}</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={(currentTime / duration) * 100 || 0}
                    onChange={handleSeek}
                    className="flex-1 h-1 bg-[#d4af37]/20 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#d4af37]"
                  />
                  <span className="text-[#d4af37] text-sm">{formatTime(duration)}</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default Music
