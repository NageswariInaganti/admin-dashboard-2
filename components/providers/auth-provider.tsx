'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'

interface User {
  id: string
  email: string
  name: string
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<void>
  signup: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    const checkAuth = () => {
      try {
        if (typeof window !== 'undefined') {
          const token = localStorage.getItem('auth-token')
          const userData = localStorage.getItem('user-data')
          
          if (token && userData) {
            const parsedUser = JSON.parse(userData)
            setUser(parsedUser)
            
            // If on auth pages and logged in, redirect to dashboard
            if (pathname === '/login' || pathname === '/signup' || pathname === '/') {
              router.push('/dashboard')
            }
          } else {
            // If on protected routes and not logged in, redirect to login
            const protectedRoutes = ['/dashboard', '/upload', '/genres', '/watch-age']
            const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route))
            
            if (isProtectedRoute) {
              router.push('/login')
            }
          }
        }
      } catch (error) {
        console.error('Auth check failed:', error)
        if (typeof window !== 'undefined') {
          localStorage.removeItem('auth-token')
          localStorage.removeItem('user-data')
        }
      } finally {
        setIsLoading(false)
      }
    }
    
    checkAuth()
  }, [pathname, router])

  const login = async (email: string, password: string) => {
    setIsLoading(true)
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      let userData = null
      
      // Check if user exists in localStorage (for demo purposes)
      if (typeof window !== 'undefined') {
        const existingUsers = JSON.parse(localStorage.getItem('registered-users') || '[]')
        const foundUser = existingUsers.find((u: any) => u.email === email && u.password === password)
        
        if (foundUser) {
          userData = {
            id: foundUser.id,
            email: foundUser.email,
            name: foundUser.name
          }
        }
      }
      
      // Also allow default admin login
      if (!userData && email === 'name@gmail.com' && password === 'Password123') {
        userData = {
          id: '1',
          email: 'name@gmail.com',
          name: 'Admin User'
        }
      }
      
      if (userData) {
        setUser(userData)
        if (typeof window !== 'undefined') {
          localStorage.setItem('auth-token', 'fake-jwt-token')
          localStorage.setItem('user-data', JSON.stringify(userData))
        }
        router.push('/dashboard')
      } else {
        throw new Error('Invalid email or password')
      }
    } catch (error) {
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const signup = async (name: string, email: string, password: string) => {
    setIsLoading(true)
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      if (typeof window !== 'undefined') {
        // Check if user already exists
        const existingUsers = JSON.parse(localStorage.getItem('registered-users') || '[]')
        const userExists = existingUsers.find((u: any) => u.email === email)
        
        if (userExists) {
          throw new Error('User with this email already exists')
        }
        
        // Create new user
        const newUser = {
          id: Math.random().toString(36).substr(2, 9),
          name,
          email,
          password // In real app, this would be hashed
        }
        
        // Save to localStorage (for demo purposes)
        existingUsers.push(newUser)
        localStorage.setItem('registered-users', JSON.stringify(existingUsers))
        
        // Auto login after signup
        const userData = { id: newUser.id, name: newUser.name, email: newUser.email }
        setUser(userData)
        localStorage.setItem('auth-token', 'fake-jwt-token')
        localStorage.setItem('user-data', JSON.stringify(userData))
      }
      
      router.push('/dashboard')
      
    } catch (error) {
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    setUser(null)
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth-token')
      localStorage.removeItem('user-data')
    }
    router.push('/login')
  }

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
