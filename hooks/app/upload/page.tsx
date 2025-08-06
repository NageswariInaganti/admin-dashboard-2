'use client'

import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Upload, X, Check, Loader2, ImageIcon, Trash2 } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import Image from 'next/image'

interface Genre {
  id: string
  name: string
}

interface WatchAge {
  id: string
  name: string
}

interface UploadedFile {
  id: string
  name: string
  url: string
  type: 'title' | 'poster' | 'backdrop'
  status: 'uploading' | 'uploaded' | 'error'
}

// Mock API functions
const fetchGenres = async (): Promise<Genre[]> => {
  await new Promise(resolve => setTimeout(resolve, 300))
  return [
    { id: '1', name: 'Action' },
    { id: '2', name: 'Comedy' },
    { id: '3', name: 'Drama' },
    { id: '4', name: 'Horror' },
    { id: '5', name: 'Sci-Fi' },
    { id: '6', name: 'Romance' },
  ]
}

const fetchWatchAges = async (): Promise<WatchAge[]> => {
  await new Promise(resolve => setTimeout(resolve, 300))
  return [
    { id: '1', name: 'G' },
    { id: '2', name: 'PG' },
    { id: '3', name: 'PG-13' },
    { id: '4', name: 'R' },
  ]
}

const uploadFile = async (file: File, type: string): Promise<UploadedFile> => {
  await new Promise(resolve => setTimeout(resolve, 2000))
  return {
    id: Math.random().toString(36).substr(2, 9),
    name: file.name,
    url: URL.createObjectURL(file),
    type: type as 'title' | 'poster' | 'backdrop',
    status: 'uploaded'
  }
}

const submitContent = async (data: any): Promise<void> => {
  await new Promise(resolve => setTimeout(resolve, 1500))
}

export default function UploadPage() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    releaseYear: new Date().getFullYear(),
    selectedGenres: [] as string[],
    selectedWatchAge: '',
  })
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const { toast } = useToast()

  const { data: genres } = useQuery({
    queryKey: ['genres'],
    queryFn: fetchGenres
  })

  const { data: watchAges } = useQuery({
    queryKey: ['watchAges'],
    queryFn: fetchWatchAges
  })

  const uploadMutation = useMutation({
    mutationFn: ({ file, type }: { file: File, type: string }) => uploadFile(file, type),
    onSuccess: (data) => {
      setUploadedFiles(prev => prev.map(f => 
        f.id === data.id ? data : f
      ))
    },
    onError: (error, variables) => {
      setUploadedFiles(prev => prev.map(f => 
        f.name === variables.file.name ? { ...f, status: 'error' } : f
      ))
    }
  })

  const submitMutation = useMutation({
    mutationFn: submitContent,
    onSuccess: () => {
      setSuccess('Content uploaded successfully!')
      setError('')
      // Reset form
      setFormData({
        title: '',
        description: '',
        releaseYear: new Date().getFullYear(),
        selectedGenres: [],
        selectedWatchAge: '',
      })
      setUploadedFiles([])
      
      toast({
        title: 'Success',
        description: 'Content uploaded successfully',
        className: 'bg-green-900 border-green-600 text-green-400'
      })
    },
    onError: () => {
      setError('Failed to upload content')
      setSuccess('')
    }
  })

  const handleFileUpload = (file: File, type: 'title' | 'poster' | 'backdrop') => {
    const tempFile: UploadedFile = {
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      url: URL.createObjectURL(file),
      type,
      status: 'uploading'
    }
    
    setUploadedFiles(prev => [...prev.filter(f => f.type !== type), tempFile])
    uploadMutation.mutate({ file, type })
  }

  const handleFileDelete = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId))
  }

  const handleGenreToggle = (genreId: string) => {
    setFormData(prev => ({
      ...prev,
      selectedGenres: prev.selectedGenres.includes(genreId)
        ? prev.selectedGenres.filter(id => id !== genreId)
        : [...prev.selectedGenres, genreId]
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!formData.title.trim()) {
      setError('Title is required')
      return
    }

    if (!formData.description.trim()) {
      setError('Description is required')
      return
    }

    if (formData.selectedGenres.length === 0) {
      setError('At least one genre must be selected')
      return
    }

    if (!formData.selectedWatchAge) {
      setError('Watch age must be selected')
      return
    }

    const titleImage = uploadedFiles.find(f => f.type === 'title' && f.status === 'uploaded')
    const posterImage = uploadedFiles.find(f => f.type === 'poster' && f.status === 'uploaded')
    const backdropImage = uploadedFiles.find(f => f.type === 'backdrop' && f.status === 'uploaded')

    if (!titleImage || !posterImage || !backdropImage) {
      setError('All three images (title, poster, backdrop) are required')
      return
    }

    submitMutation.mutate({
      ...formData,
      images: {
        title: titleImage.url,
        poster: posterImage.url,
        backdrop: backdropImage.url
      }
    })
  }

  const FileUploadCard = ({ type, title }: { type: 'title' | 'poster' | 'backdrop', title: string }) => {
    const file = uploadedFiles.find(f => f.type === type)
    
    return (
      <Card className="bg-gray-900 border-yellow-600">
        <CardHeader>
          <CardTitle className="text-yellow-400 text-sm">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          {file ? (
            <div className="space-y-3">
              <div className="relative aspect-video bg-gray-800 rounded-lg overflow-hidden">
                <Image
                  src={file.url || "/placeholder.svg"}
                  alt={file.name}
                  fill
                  className="object-cover"
                />
                {file.status === 'uploading' && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <Loader2 className="h-6 w-6 animate-spin text-yellow-400" />
                  </div>
                )}
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {file.status === 'uploaded' && (
                    <>
                      <Check className="h-4 w-4 text-green-400" />
                      <span className="text-green-400 text-sm">Uploaded</span>
                    </>
                  )}
                  {file.status === 'uploading' && (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-yellow-400" />
                      <span className="text-yellow-400 text-sm">Uploading...</span>
                    </>
                  )}
                  {file.status === 'error' && (
                    <>
                      <X className="h-4 w-4 text-red-400" />
                      <span className="text-red-400 text-sm">Error</span>
                    </>
                  )}
                </div>
                
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => handleFileDelete(file.id)}
                  className="h-8 w-8 text-red-400 hover:bg-red-600/20"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center aspect-video border-2 border-dashed border-yellow-600 rounded-lg cursor-pointer hover:border-yellow-500 transition-colors">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="w-8 h-8 mb-4 text-yellow-600" />
                <p className="mb-2 text-sm text-yellow-600">
                  <span className="font-semibold">Click to upload</span>
                </p>
                <p className="text-xs text-yellow-600/70">PNG, JPG or JPEG</p>
              </div>
              <input
                type="file"
                className="hidden"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    handleFileUpload(file, type)
                  }
                }}
              />
            </label>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-yellow-400">Upload Content</h1>
          <p className="text-yellow-600 mt-2">Add new movies and TV shows to your platform</p>
        </div>

        {/* Success/Error Messages */}
        {success && (
          <Alert className="border-green-600 bg-green-900/20">
            <Check className="h-4 w-4" />
            <AlertDescription className="text-green-400">{success}</AlertDescription>
          </Alert>
        )}

        {error && (
          <Alert className="border-red-600 bg-red-900/20">
            <X className="h-4 w-4" />
            <AlertDescription className="text-red-400">{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <Card className="bg-gray-900 border-yellow-600">
            <CardHeader>
              <CardTitle className="text-yellow-400">Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-yellow-400">Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Enter content title"
                    className="bg-gray-800 border-yellow-600 text-yellow-400"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="releaseYear" className="text-yellow-400">Release Year *</Label>
                  <Input
                    id="releaseYear"
                    type="number"
                    min="1900"
                    max={new Date().getFullYear() + 5}
                    value={formData.releaseYear}
                    onChange={(e) => setFormData({ ...formData, releaseYear: parseInt(e.target.value) || new Date().getFullYear() })}
                    className="bg-gray-800 border-yellow-600 text-yellow-400"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description" className="text-yellow-400">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Enter content description"
                  rows={4}
                  className="bg-gray-800 border-yellow-600 text-yellow-400 resize-none"
                />
              </div>
            </CardContent>
          </Card>

          {/* Genres and Watch Age */}
          <Card className="bg-gray-900 border-yellow-600">
            <CardHeader>
              <CardTitle className="text-yellow-400">Classification</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-yellow-400">Genres * (Select multiple)</Label>
                <div className="flex flex-wrap gap-2">
                  {genres?.map((genre) => (
                    <Badge
                      key={genre.id}
                      variant={formData.selectedGenres.includes(genre.id) ? "default" : "outline"}
                      className={`cursor-pointer transition-colors ${
                        formData.selectedGenres.includes(genre.id)
                          ? 'bg-yellow-600 text-black hover:bg-yellow-700'
                          : 'border-yellow-600 text-yellow-400 hover:bg-yellow-600/20'
                      }`}
                      onClick={() => handleGenreToggle(genre.id)}
                    >
                      {genre.name}
                    </Badge>
                  ))}
                </div>
              </div>
              
              <div className="space-y-2">
                <Label className="text-yellow-400">Watch Age * (Select one)</Label>
                <div className="flex flex-wrap gap-2">
                  {watchAges?.map((watchAge) => (
                    <Badge
                      key={watchAge.id}
                      variant={formData.selectedWatchAge === watchAge.id ? "default" : "outline"}
                      className={`cursor-pointer transition-colors ${
                        formData.selectedWatchAge === watchAge.id
                          ? 'bg-yellow-600 text-black hover:bg-yellow-700'
                          : 'border-yellow-600 text-yellow-400 hover:bg-yellow-600/20'
                      }`}
                      onClick={() => setFormData({ ...formData, selectedWatchAge: watchAge.id })}
                    >
                      {watchAge.name}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Image Uploads */}
          <Card className="bg-gray-900 border-yellow-600">
            <CardHeader>
              <CardTitle className="text-yellow-400">Images *</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FileUploadCard type="title" title="Title Image" />
                <FileUploadCard type="poster" title="Poster Image" />
                <FileUploadCard type="backdrop" title="Backdrop Image" />
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={submitMutation.isPending}
              className="bg-yellow-600 hover:bg-yellow-700 text-black font-semibold px-8"
            >
              {submitMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading Content...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Upload Content
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  )
}
