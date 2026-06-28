import React, { createContext, useContext, useState, useEffect } from 'react'
import Parse from '../lib/parse'

interface User {
  id: string
  email: string
  username?: string
}

interface AuthContextType {
  currentUser: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, username: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check current user on mount
    const checkUser = async () => {
      const user = Parse.User.current()
      if (user) {
        setCurrentUser({
          id: user.id || '',
          email: user.getEmail() || '',
          username: user.getUsername() || undefined
        })
      }
      setLoading(false)
    }
    checkUser()
  }, [])

  const login = async (email: string, password: string) => {
    await Parse.User.logIn(email, password)
    const user = Parse.User.current()
    if (user) {
      setCurrentUser({
        id: user.id || '',
        email: user.getEmail() || '',
        username: user.getUsername() || undefined
      })
    }
  }

  const register = async (email: string, username: string, password: string) => {
    const user = new Parse.User()
    user.set('username', username)
    user.set('email', email)
    user.set('password', password)
    await user.signUp()
    setCurrentUser({
      id: user.id || '',
      email: user.getEmail() || '',
      username: user.getUsername() || undefined
    })
  }

  const logout = async () => {
    await Parse.User.logOut()
    setCurrentUser(null)
  }

  return (
    <AuthContext.Provider value={{ currentUser, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
