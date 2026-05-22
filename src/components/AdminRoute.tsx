import React, { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { checkIsAdmin } from '../lib/admin'

interface AdminRouteProps {
  children: React.ReactNode
}

export function AdminRoute({ children }: AdminRouteProps) {
  const { user, loading: authLoading } = useAuth()
  const [adminLoading, setAdminLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    async function checkAdminStatus() {
      if (!user) {
        setAdminLoading(false)
        return
      }

      try {
        const adminStatus = await checkIsAdmin(user.id)
        setIsAdmin(adminStatus)
      } catch (error) {
        console.error('Error checking admin status in AdminRoute:', error)
        setIsAdmin(false)
      } finally {
        setAdminLoading(false)
      }
    }

    // Only check admin status if user is authenticated and auth is not loading
    if (!authLoading) {
      checkAdminStatus()
    }
  }, [user, authLoading])

  // Show loading spinner while checking authentication or admin status
  if (authLoading || adminLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  // Redirect to login if not authenticated
  if (!user) {
    return <Navigate to="/" replace />
  }

  // Redirect to user app if authenticated but not admin
  if (!isAdmin) {
    return <Navigate to="/app" replace />
  }

  // User is authenticated and is admin - render the protected content
  return <>{children}</>
}
