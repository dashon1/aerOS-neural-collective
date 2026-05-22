import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { LogOut, User } from 'lucide-react'

const UserAppSimple = () => {
  const navigate = useNavigate()
  const { signOut, user } = useAuth()

  const handleSignOut = async () => {
    try {
      await signOut()
      navigate('/')
    } catch (error) {
      console.error('Sign out error:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      {/* Header */}
      <div className="bg-black/20 backdrop-blur-sm border-b border-white/10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold">ARA M5 - User Dashboard</h1>
                <p className="text-sm text-gray-300">Welcome, {user?.email}</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={handleSignOut}
                className="flex items-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors duration-200"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-4">
              🎉 SUCCESS! User Interface is Working
            </h2>
            <p className="text-gray-300 text-lg">
              You are successfully logged in as a regular user and accessing the user interface.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-6">
              <h3 className="text-xl font-semibold mb-3">✅ Authentication Working</h3>
              <p className="text-gray-300">User authentication is functioning correctly.</p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-6">
              <h3 className="text-xl font-semibold mb-3">✅ Routing Working</h3>
              <p className="text-gray-300">Regular users are properly routed to the user interface.</p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-6">
              <h3 className="text-xl font-semibold mb-3">✅ Component Working</h3>
              <p className="text-gray-300">The user interface component is rendering successfully.</p>
            </div>
          </div>

          <div className="mt-8 text-center">
            <p className="text-gray-400">
              This simplified interface confirms the core functionality is working.
              Full features can be restored once any data loading issues are resolved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserAppSimple;
