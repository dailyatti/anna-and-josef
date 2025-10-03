import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useLanguage } from '../contexts/LanguageContext'
import { supabase } from '../lib/supabase'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Textarea } from '../components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'
import { Upload, Trash2, Music, Users, Search, Filter, Download, Play, Pause, X, CheckCircle, AlertCircle } from 'lucide-react'

export default function Admin() {
  const { user } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(false)
  
  // Track upload form
  const [title, setTitle] = useState('')
  const [artist, setArtist] = useState('')
  const [category, setCategory] = useState('Keresztény Zene')
  const [description, setDescription] = useState('')
  const [audioFile, setAudioFile] = useState(null)
  const [coverImage, setCoverImage] = useState(null)
  const [audioPreview, setAudioPreview] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadStatus, setUploadStatus] = useState(null) // 'uploading', 'success', 'error'
  
  // Drag and drop
  const [isDragging, setIsDragging] = useState(false)
  
  // Tracks management
  const [tracks, setTracks] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [filterCategory, setFilterCategory] = useState('all')
  const [currentlyPlaying, setCurrentlyPlaying] = useState(null)
  
  // Users management
  const [users, setUsers] = useState([])
  
  // Statistics
  const [stats, setStats] = useState({
    totalTracks: 0,
    totalUsers: 0,
    activeSubscriptions: 0,
    totalRevenue: 0
  })

  useEffect(() => {
    checkAdminStatus()
  }, [user])

  useEffect(() => {
    if (isAdmin) {
      fetchTracks()
      fetchUsers()
      fetchStats()
    }
  }, [isAdmin])

  const checkAdminStatus = async () => {
    if (!user) {
      navigate('/login')
      return
    }

    const { data, error } = await supabase
      .from('admin_users')
      .select('*')
      .eq('email', user.email)
      .single()

    if (data) {
      setIsAdmin(true)
    } else {
      navigate('/')
    }
  }

  const fetchTracks = async () => {
    const { data, error } = await supabase
      .from('tracks')
      .select('*')
      .order('created_at', { ascending: false })

    if (data) {
      setTracks(data)
    }
  }

  const fetchUsers = async () => {
    const { data: customers } = await supabase
      .from('stripe_customers')
      .select(`
        *,
        stripe_subscriptions (*)
      `)
      .order('created_at', { ascending: false })

    if (customers) {
      setUsers(customers)
    }
  }

  const fetchStats = async () => {
    // Total tracks
    const { count: trackCount } = await supabase
      .from('tracks')
      .select('*', { count: 'exact', head: true })

    // Total users
    const { count: userCount } = await supabase
      .from('stripe_customers')
      .select('*', { count: 'exact', head: true })

    // Active subscriptions
    const { count: activeCount } = await supabase
      .from('stripe_subscriptions')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'active')

    setStats({
      totalTracks: trackCount || 0,
      totalUsers: userCount || 0,
      activeSubscriptions: activeCount || 0,
      totalRevenue: (activeCount || 0) * 2.99 // Simplified calculation
    })
  }

  const handleAudioFileChange = (file) => {
    if (file && file.type.startsWith('audio/')) {
      setAudioFile(file)
      const url = URL.createObjectURL(file)
      setAudioPreview(url)
      
      // Extract metadata
      const audio = new Audio(url)
      audio.addEventListener('loadedmetadata', () => {
        console.log('Duration:', audio.duration)
      })
    } else {
      alert('Please select a valid audio file')
    }
  }

  const handleImageFileChange = (file) => {
    if (file && file.type.startsWith('image/')) {
      setCoverImage(file)
      const url = URL.createObjectURL(file)
      setImagePreview(url)
    } else {
      alert('Please select a valid image file')
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e, type) => {
    e.preventDefault()
    setIsDragging(false)
    
    const file = e.dataTransfer.files[0]
    if (type === 'audio') {
      handleAudioFileChange(file)
    } else if (type === 'image') {
      handleImageFileChange(file)
    }
  }

  const handleUpload = async (e) => {
    e.preventDefault()

    if (!title || !artist || !audioFile) {
      alert('Please fill in all required fields')
      return
    }

    setLoading(true)
    setUploadStatus('uploading')
    setUploadProgress(0)

    try {
      // Simulate progress for audio upload
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 10
        })
      }, 200)

      // Upload audio file
      const audioFileName = `${Date.now()}_${audioFile.name}`
      const { data: audioData, error: audioError } = await supabase.storage
        .from('tracks')
        .upload(audioFileName, audioFile)

      if (audioError) throw audioError

      const { data: { publicUrl: audioUrl } } = supabase.storage
        .from('tracks')
        .getPublicUrl(audioFileName)

      setUploadProgress(95)

      // Upload cover image if provided
      let coverUrl = '/image.png'
      if (coverImage) {
        const coverFileName = `${Date.now()}_${coverImage.name}`
        const { data: coverData, error: coverError } = await supabase.storage
          .from('track-images')
          .upload(coverFileName, coverImage)

        if (!coverError) {
          const { data: { publicUrl } } = supabase.storage
            .from('track-images')
            .getPublicUrl(coverFileName)
          coverUrl = publicUrl
        }
      }

      setUploadProgress(98)

      // Insert track into database
      const { error: insertError } = await supabase
        .from('tracks')
        .insert({
          title,
          artist,
          category,
          genre: category,
          description,
          audio_url: audioUrl,
          cover_image_url: coverUrl
        })

      if (insertError) throw insertError

      setUploadProgress(100)
      setUploadStatus('success')
      
      // Reset form after 2 seconds
      setTimeout(() => {
        setTitle('')
        setArtist('')
        setCategory('Keresztény Zene')
        setDescription('')
        setAudioFile(null)
        setCoverImage(null)
        setAudioPreview(null)
        setImagePreview(null)
        setUploadProgress(0)
        setUploadStatus(null)
        fetchTracks()
        fetchStats()
      }, 2000)

    } catch (error) {
      console.error('Upload error:', error)
      setUploadStatus('error')
      alert(t('uploadError') + ': ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (trackId, audioUrl, coverUrl) => {
    if (!confirm('Are you sure you want to delete this track?')) return

    try {
      // Delete from database
      const { error: deleteError } = await supabase
        .from('tracks')
        .delete()
        .eq('id', trackId)

      if (deleteError) throw deleteError

      // Delete audio file from storage
      if (audioUrl) {
        const audioPath = audioUrl.split('/').pop()
        await supabase.storage.from('tracks').remove([audioPath])
      }

      // Delete cover image from storage
      if (coverUrl && coverUrl !== '/image.png') {
        const coverPath = coverUrl.split('/').pop()
        await supabase.storage.from('track-images').remove([coverPath])
      }

      alert('Track deleted successfully')
      fetchTracks()
      fetchStats()
    } catch (error) {
      console.error('Delete error:', error)
      alert('Error deleting track: ' + error.message)
    }
  }

  const filteredTracks = tracks.filter(track => {
    const matchesSearch = track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         track.artist.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = filterCategory === 'all' || track.category === filterCategory
    return matchesSearch && matchesCategory
  })

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#0d2818] flex items-center justify-center">
        <div className="text-[#d4af37] text-xl">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0d2818] via-[#1a4d2e] to-[#0d2818] py-12 px-4">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-[#d4af37] mb-2 flex items-center gap-3">
            <Music className="h-10 w-10" />
            {t('adminPanel')}
          </h1>
          <p className="text-[#d4af37]/70">Professional Music Management System</p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-[#1a4d2e]/50 backdrop-blur-sm border border-[#d4af37]/20 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#d4af37]/70 text-sm">Total Tracks</p>
                <p className="text-3xl font-bold text-[#d4af37]">{stats.totalTracks}</p>
              </div>
              <Music className="h-12 w-12 text-[#d4af37]/30" />
            </div>
          </div>

          <div className="bg-[#1a4d2e]/50 backdrop-blur-sm border border-[#d4af37]/20 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#d4af37]/70 text-sm">Total Users</p>
                <p className="text-3xl font-bold text-[#d4af37]">{stats.totalUsers}</p>
              </div>
              <Users className="h-12 w-12 text-[#d4af37]/30" />
            </div>
          </div>

          <div className="bg-[#1a4d2e]/50 backdrop-blur-sm border border-[#d4af37]/20 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#d4af37]/70 text-sm">Active Subscriptions</p>
                <p className="text-3xl font-bold text-[#d4af37]">{stats.activeSubscriptions}</p>
              </div>
              <CheckCircle className="h-12 w-12 text-[#d4af37]/30" />
            </div>
          </div>

          <div className="bg-[#1a4d2e]/50 backdrop-blur-sm border border-[#d4af37]/20 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#d4af37]/70 text-sm">Monthly Revenue</p>
                <p className="text-3xl font-bold text-[#d4af37]">${stats.totalRevenue.toFixed(2)}</p>
              </div>
              <Download className="h-12 w-12 text-[#d4af37]/30" />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="upload" className="space-y-6">
          <TabsList className="bg-[#1a4d2e]/50 border border-[#d4af37]/20">
            <TabsTrigger value="upload" className="data-[state=active]:bg-[#d4af37] data-[state=active]:text-[#0d2818]">
              <Upload className="h-4 w-4 mr-2" />
              Upload Music
            </TabsTrigger>
            <TabsTrigger value="manage" className="data-[state=active]:bg-[#d4af37] data-[state=active]:text-[#0d2818]">
              <Music className="h-4 w-4 mr-2" />
              Manage Tracks ({filteredTracks.length})
            </TabsTrigger>
            <TabsTrigger value="users" className="data-[state=active]:bg-[#d4af37] data-[state=active]:text-[#0d2818]">
              <Users className="h-4 w-4 mr-2" />
              Manage Users ({users.length})
            </TabsTrigger>
          </TabsList>

          {/* Upload Tab */}
          <TabsContent value="upload">
            <div className="bg-[#1a4d2e]/50 backdrop-blur-sm border border-[#d4af37]/20 rounded-lg p-8">
              <h2 className="text-2xl font-bold text-[#d4af37] mb-6">Upload New Track</h2>
              
              <form onSubmit={handleUpload} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Left Column */}
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="title" className="text-[#d4af37]">{t('trackTitle')} *</Label>
                      <Input
                        id="title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Enter track title..."
                        className="bg-[#0d2818] border-[#d4af37]/20 text-[#d4af37] placeholder:text-[#d4af37]/30"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="artist" className="text-[#d4af37]">{t('artist')} *</Label>
                      <Input
                        id="artist"
                        value={artist}
                        onChange={(e) => setArtist(e.target.value)}
                        placeholder="Enter artist name..."
                        className="bg-[#0d2818] border-[#d4af37]/20 text-[#d4af37] placeholder:text-[#d4af37]/30"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="category" className="text-[#d4af37]">{t('category')} *</Label>
                      <Select value={category} onValueChange={setCategory}>
                        <SelectTrigger className="bg-[#0d2818] border-[#d4af37]/20 text-[#d4af37]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-[#1a4d2e] border-[#d4af37]/20">
                          <SelectItem value="Keresztény Zene" className="text-[#d4af37]">Keresztény Zene (Christian Music)</SelectItem>
                          <SelectItem value="Ápoló Zene" className="text-[#d4af37]">Ápoló Zene (Caregiver Music)</SelectItem>
                          <SelectItem value="Motivációs Zene" className="text-[#d4af37]">Motivációs Zene (Motivational Music)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description" className="text-[#d4af37]">Description</Label>
                      <Textarea
                        id="description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Enter track description..."
                        rows={4}
                        className="bg-[#0d2818] border-[#d4af37]/20 text-[#d4af37] placeholder:text-[#d4af37]/30"
                      />
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="space-y-6">
                    {/* Audio File Upload */}
                    <div className="space-y-2">
                      <Label className="text-[#d4af37]">{t('audioFile')} *</Label>
                      <div
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={(e) => handleDrop(e, 'audio')}
                        className={`border-2 border-dashed rounded-lg p-6 text-center transition-all ${
                          isDragging ? 'border-[#d4af37] bg-[#d4af37]/10' : 'border-[#d4af37]/20'
                        }`}
                      >
                        {audioPreview ? (
                          <div className="space-y-3">
                            <Music className="h-12 w-12 text-[#d4af37] mx-auto" />
                            <p className="text-[#d4af37] font-medium">{audioFile.name}</p>
                            <audio src={audioPreview} controls className="w-full" />
                            <Button
                              type="button"
                              onClick={() => {
                                setAudioFile(null)
                                setAudioPreview(null)
                              }}
                              variant="outline"
                              className="border-[#d4af37]/20 text-[#d4af37]"
                            >
                              <X className="h-4 w-4 mr-2" />
                              Remove
                            </Button>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <Upload className="h-12 w-12 text-[#d4af37]/50 mx-auto" />
                            <p className="text-[#d4af37]/70">Drag & drop audio file here</p>
                            <p className="text-[#d4af37]/50 text-sm">or</p>
                            <Input
                              type="file"
                              accept="audio/*"
                              onChange={(e) => handleAudioFileChange(e.target.files[0])}
                              className="bg-[#0d2818] border-[#d4af37]/20 text-[#d4af37]"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Cover Image Upload */}
                    <div className="space-y-2">
                      <Label className="text-[#d4af37]">{t('coverImage')}</Label>
                      <div
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={(e) => handleDrop(e, 'image')}
                        className={`border-2 border-dashed rounded-lg p-6 text-center transition-all ${
                          isDragging ? 'border-[#d4af37] bg-[#d4af37]/10' : 'border-[#d4af37]/20'
                        }`}
                      >
                        {imagePreview ? (
                          <div className="space-y-3">
                            <img src={imagePreview} alt="Preview" className="h-32 w-32 object-cover rounded-lg mx-auto" />
                            <p className="text-[#d4af37] font-medium">{coverImage.name}</p>
                            <Button
                              type="button"
                              onClick={() => {
                                setCoverImage(null)
                                setImagePreview(null)
                              }}
                              variant="outline"
                              className="border-[#d4af37]/20 text-[#d4af37]"
                            >
                              <X className="h-4 w-4 mr-2" />
                              Remove
                            </Button>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <Upload className="h-12 w-12 text-[#d4af37]/50 mx-auto" />
                            <p className="text-[#d4af37]/70">Drag & drop cover image here</p>
                            <p className="text-[#d4af37]/50 text-sm">or</p>
                            <Input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleImageFileChange(e.target.files[0])}
                              className="bg-[#0d2818] border-[#d4af37]/20 text-[#d4af37]"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Upload Progress */}
                {uploadStatus === 'uploading' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[#d4af37]">
                      <span>Uploading...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-[#0d2818] rounded-full h-2">
                      <div
                        className="bg-[#d4af37] h-2 rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Success Message */}
                {uploadStatus === 'success' && (
                  <div className="flex items-center gap-2 text-green-500 bg-green-500/10 border border-green-500/20 rounded-lg p-4">
                    <CheckCircle className="h-5 w-5" />
                    <span>Track uploaded successfully!</span>
                  </div>
                )}

                {/* Error Message */}
                {uploadStatus === 'error' && (
                  <div className="flex items-center gap-2 text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg p-4">
                    <AlertCircle className="h-5 w-5" />
                    <span>Upload failed. Please try again.</span>
                  </div>
                )}

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={loading || !audioFile}
                  className="w-full bg-[#d4af37] text-[#0d2818] hover:bg-[#f0d98e] font-bold py-6 text-lg"
                >
                  {loading ? (
                    <>
                      <Upload className="h-5 w-5 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="h-5 w-5 mr-2" />
                      {t('upload')}
                    </>
                  )}
                </Button>
              </form>
            </div>
          </TabsContent>

          {/* Manage Tracks Tab */}
          <TabsContent value="manage">
            <div className="bg-[#1a4d2e]/50 backdrop-blur-sm border border-[#d4af37]/20 rounded-lg p-8">
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-[#d4af37]/50" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search tracks..."
                    className="pl-10 bg-[#0d2818] border-[#d4af37]/20 text-[#d4af37] placeholder:text-[#d4af37]/30"
                  />
                </div>
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger className="w-full md:w-64 bg-[#0d2818] border-[#d4af37]/20 text-[#d4af37]">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1a4d2e] border-[#d4af37]/20">
                    <SelectItem value="all" className="text-[#d4af37]">All Categories</SelectItem>
                    <SelectItem value="Keresztény Zene" className="text-[#d4af37]">Keresztény Zene</SelectItem>
                    <SelectItem value="Ápoló Zene" className="text-[#d4af37]">Ápoló Zene</SelectItem>
                    <SelectItem value="Motivációs Zene" className="text-[#d4af37]">Motivációs Zene</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTracks.map((track) => (
                  <div key={track.id} className="bg-[#0d2818]/50 border border-[#d4af37]/20 rounded-lg overflow-hidden hover:border-[#d4af37]/40 transition-all">
                    <div className="aspect-square relative">
                      <img
                        src={track.cover_image_url || '/image.png'}
                        alt={track.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 right-2">
                        <Button
                          onClick={() => handleDelete(track.id, track.audio_url, track.cover_image_url)}
                          size="sm"
                          className="bg-red-500/80 hover:bg-red-600 text-white"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="text-lg font-bold text-[#d4af37] mb-1 truncate">{track.title}</h3>
                      <p className="text-[#d4af37]/70 text-sm mb-2 truncate">{track.artist}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-[#d4af37]/50 bg-[#d4af37]/10 px-2 py-1 rounded">
                          {track.category}
                        </span>
                        <span className="text-xs text-[#d4af37]/50">
                          {new Date(track.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {filteredTracks.length === 0 && (
                <div className="text-center py-12">
                  <Music className="h-16 w-16 text-[#d4af37]/30 mx-auto mb-4" />
                  <p className="text-[#d4af37]/70">No tracks found</p>
                </div>
              )}
            </div>
          </TabsContent>

          {/* Manage Users Tab */}
          <TabsContent value="users">
            <div className="bg-[#1a4d2e]/50 backdrop-blur-sm border border-[#d4af37]/20 rounded-lg p-8">
              <h2 className="text-2xl font-bold text-[#d4af37] mb-6">User Management</h2>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-[#d4af37]/20">
                      <th className="text-left py-3 px-4 text-[#d4af37]">Customer ID</th>
                      <th className="text-left py-3 px-4 text-[#d4af37]">User ID</th>
                      <th className="text-left py-3 px-4 text-[#d4af37]">Subscription Status</th>
                      <th className="text-left py-3 px-4 text-[#d4af37]">Created At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id} className="border-b border-[#d4af37]/10 hover:bg-[#d4af37]/5">
                        <td className="py-3 px-4 text-[#d4af37]/70 font-mono text-sm">{user.customer_id}</td>
                        <td className="py-3 px-4 text-[#d4af37]/70 font-mono text-sm">{user.user_id?.substring(0, 8)}...</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded text-xs ${
                            user.stripe_subscriptions?.[0]?.status === 'active'
                              ? 'bg-green-500/20 text-green-500'
                              : user.stripe_subscriptions?.[0]?.status === 'trialing'
                              ? 'bg-blue-500/20 text-blue-500'
                              : 'bg-gray-500/20 text-gray-500'
                          }`}>
                            {user.stripe_subscriptions?.[0]?.status || 'none'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-[#d4af37]/70 text-sm">
                          {new Date(user.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {users.length === 0 && (
                <div className="text-center py-12">
                  <Users className="h-16 w-16 text-[#d4af37]/30 mx-auto mb-4" />
                  <p className="text-[#d4af37]/70">No users found</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
