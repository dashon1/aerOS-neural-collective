import { supabase } from './supabase'

// Check if the current user is an admin
export async function checkIsAdmin(userId: string): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from('admin_users')
      .select('id, admin_level')
      .eq('user_id', userId)
      .single()
    
    if (error) {
      if (error.code === 'PGRST116') {
        // No rows found - user is not an admin
        return false
      } else {
        console.error('Error checking admin status:', error)
        return false
      }
    }
    
    const isAdmin = !!data
    return isAdmin
  } catch (error) {
    console.error('Exception checking admin status:', error)
    return false
  }
}

// Get admin details for a user
export async function getAdminDetails(userId: string) {
  try {
    const { data, error } = await supabase
      .from('admin_users')
      .select('*')
      .eq('user_id', userId)
      .single()
    
    if (error) {
      console.error('Error getting admin details:', error)
      return null
    }
    
    return data
  } catch (error) {
    console.error('Error getting admin details:', error)
    return null
  }
}

// Admin user interface
export interface AdminUser {
  id: string
  user_id: string
  admin_level?: string
  permissions?: any
  granted_by?: string
  granted_at?: string
  created_at?: string
}