'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Plus, Edit, Trash2, Loader2 } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface WatchAge {
  id: string
  name: string
  description: string
  minAge: number
  createdAt: string
}

// Mock API functions
const fetchWatchAges = async (): Promise<WatchAge[]> => {
  await new Promise(resolve => setTimeout(resolve, 500))
  return [
    { id: '1', name: 'G', description: 'General Audiences', minAge: 0, createdAt: '2024-01-01' },
    { id: '2', name: 'PG', description: 'Parental Guidance Suggested', minAge: 8, createdAt: '2024-01-02' },
    { id: '3', name: 'PG-13', description: 'Parents Strongly Cautioned', minAge: 13, createdAt: '2024-01-03' },
    { id: '4', name: 'R', description: 'Restricted', minAge: 17, createdAt: '2024-01-04' },
  ]
}

const createWatchAge = async (watchAge: Omit<WatchAge, 'id' | 'createdAt'>): Promise<WatchAge> => {
  await new Promise(resolve => setTimeout(resolve, 1000))
  return {
    ...watchAge,
    id: Math.random().toString(36).substr(2, 9),
    createdAt: new Date().toISOString()
  }
}

const updateWatchAge = async (watchAge: WatchAge): Promise<WatchAge> => {
  await new Promise(resolve => setTimeout(resolve, 1000))
  return watchAge
}

const deleteWatchAge = async (id: string): Promise<void> => {
  await new Promise(resolve => setTimeout(resolve, 1000))
}

export default function WatchAgePage() {
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingWatchAge, setEditingWatchAge] = useState<WatchAge | null>(null)
  const [formData, setFormData] = useState({ name: '', description: '', minAge: 0 })
  const [error, setError] = useState('')
  const { toast } = useToast()
  const queryClient = useQueryClient()

  const { data: watchAges, isLoading } = useQuery({
    queryKey: ['watchAges'],
    queryFn: fetchWatchAges
  })

  const createMutation = useMutation({
    mutationFn: createWatchAge,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['watchAges'] })
      setIsCreateOpen(false)
      setFormData({ name: '', description: '', minAge: 0 })
      setError('')
      toast({
        title: 'Success',
        description: 'Watch age created successfully',
        className: 'bg-green-900 border-green-600 text-green-400'
      })
    },
    onError: () => {
      setError('Failed to create watch age')
    }
  })

  const updateMutation = useMutation({
    mutationFn: updateWatchAge,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['watchAges'] })
      setEditingWatchAge(null)
      setFormData({ name: '', description: '', minAge: 0 })
      setError('')
      toast({
        title: 'Success',
        description: 'Watch age updated successfully',
        className: 'bg-green-900 border-green-600 text-green-400'
      })
    },
    onError: () => {
      setError('Failed to update watch age')
    }
  })

  const deleteMutation = useMutation({
    mutationFn: deleteWatchAge,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['watchAges'] })
      toast({
        title: 'Success',
        description: 'Watch age deleted successfully',
        className: 'bg-green-900 border-green-600 text-green-400'
      })
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to delete watch age',
        className: 'bg-red-900 border-red-600 text-red-400'
      })
    }
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!formData.name.trim()) {
      setError('Watch age name is required')
      return
    }

    if (formData.minAge < 0) {
      setError('Minimum age must be 0 or greater')
      return
    }

    if (editingWatchAge) {
      updateMutation.mutate({
        ...editingWatchAge,
        ...formData
      })
    } else {
      createMutation.mutate(formData)
    }
  }

  const handleEdit = (watchAge: WatchAge) => {
    setEditingWatchAge(watchAge)
    setFormData({ name: watchAge.name, description: watchAge.description, minAge: watchAge.minAge })
    setError('')
  }

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this watch age?')) {
      deleteMutation.mutate(id)
    }
  }

  const resetForm = () => {
    setFormData({ name: '', description: '', minAge: 0 })
    setEditingWatchAge(null)
    setError('')
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-yellow-400">Manage Watch Age</h1>
            <p className="text-yellow-600 mt-2">Create and manage age classifications</p>
          </div>
          
          <Dialog open={isCreateOpen} onOpenChange={(open) => {
            setIsCreateOpen(open)
            if (!open) resetForm()
          }}>
            <DialogTrigger asChild>
              <Button className="bg-yellow-600 hover:bg-yellow-700 text-black">
                <Plus className="mr-2 h-4 w-4" />
                Add Watch Age
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-900 border-yellow-600">
              <DialogHeader>
                <DialogTitle className="text-yellow-400">Create New Watch Age</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <Alert className="border-red-600 bg-red-900/20">
                    <AlertDescription className="text-red-400">{error}</AlertDescription>
                  </Alert>
                )}
                
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-yellow-400">Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., PG-13"
                    className="bg-gray-800 border-yellow-600 text-yellow-400"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="description" className="text-yellow-400">Description</Label>
                  <Input
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Enter description"
                    className="bg-gray-800 border-yellow-600 text-yellow-400"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="minAge" className="text-yellow-400">Minimum Age</Label>
                  <Input
                    id="minAge"
                    type="number"
                    min="0"
                    value={formData.minAge}
                    onChange={(e) => setFormData({ ...formData, minAge: parseInt(e.target.value) || 0 })}
                    placeholder="0"
                    className="bg-gray-800 border-yellow-600 text-yellow-400"
                  />
                </div>
                
                <div className="flex justify-end space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsCreateOpen(false)}
                    className="border-yellow-600 text-yellow-400 hover:bg-yellow-600/20"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={createMutation.isPending}
                    className="bg-yellow-600 hover:bg-yellow-700 text-black"
                  >
                    {createMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      'Create Watch Age'
                    )}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Watch Ages List */}
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-yellow-400" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {watchAges?.map((watchAge) => (
              <Card key={watchAge.id} className="bg-gray-900 border-yellow-600">
                <CardHeader>
                  <CardTitle className="text-yellow-400 flex justify-between items-center">
                    {watchAge.name}
                    <div className="flex space-x-2">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleEdit(watchAge)}
                        className="h-8 w-8 text-yellow-400 hover:bg-yellow-600/20"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleDelete(watchAge.id)}
                        disabled={deleteMutation.isPending}
                        className="h-8 w-8 text-red-400 hover:bg-red-600/20"
                      >
                        {deleteMutation.isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-yellow-600 text-sm">{watchAge.description}</p>
                  <p className="text-yellow-400 text-sm mt-2">
                    Minimum Age: {watchAge.minAge}+
                  </p>
                  <p className="text-yellow-600/70 text-xs mt-2">
                    Created: {new Date(watchAge.createdAt).toLocaleDateString()}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Edit Dialog */}
        <Dialog open={!!editingWatchAge} onOpenChange={(open) => {
          if (!open) resetForm()
        }}>
          <DialogContent className="bg-gray-900 border-yellow-600">
            <DialogHeader>
              <DialogTitle className="text-yellow-400">Edit Watch Age</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <Alert className="border-red-600 bg-red-900/20">
                  <AlertDescription className="text-red-400">{error}</AlertDescription>
                </Alert>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="edit-name" className="text-yellow-400">Name</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., PG-13"
                  className="bg-gray-800 border-yellow-600 text-yellow-400"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-description" className="text-yellow-400">Description</Label>
                <Input
                  id="edit-description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Enter description"
                  className="bg-gray-800 border-yellow-600 text-yellow-400"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-minAge" className="text-yellow-400">Minimum Age</Label>
                <Input
                  id="edit-minAge"
                  type="number"
                  min="0"
                  value={formData.minAge}
                  onChange={(e) => setFormData({ ...formData, minAge: parseInt(e.target.value) || 0 })}
                  placeholder="0"
                  className="bg-gray-800 border-yellow-600 text-yellow-400"
                />
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetForm}
                  className="border-yellow-600 text-yellow-400 hover:bg-yellow-600/20"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={updateMutation.isPending}
                  className="bg-yellow-600 hover:bg-yellow-700 text-black"
                >
                  {updateMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    'Update Watch Age'
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  )
}
