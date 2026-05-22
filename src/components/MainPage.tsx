import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Moon, Sun, Brain, Cpu, Zap, Calculator, Target, Activity } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { checkIsAdmin } from '../lib/admin'

const MainPage = () => {
  const [darkMode, setDarkMode] = useState(false) // Light theme like u55
  const [activeTab, setActiveTab] = useState('Agent Login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  
  const { signIn, user } = useAuth()
  const navigate = useNavigate()

  // Redirect already logged in users
  useEffect(() => {
    const redirectLoggedInUser = async () => {
      if (user) {
        try {
          const isAdmin = await checkIsAdmin(user.id)
          if (isAdmin) {
            navigate('/dashboard', { replace: true })
          } else {
            navigate('/app', { replace: true })
          }
        } catch (error) {
          console.error('Error checking admin status for redirect:', error)
          navigate('/app', { replace: true })
        }
      }
    }
    
    if (user) {
      const timeoutId = setTimeout(redirectLoggedInUser, 100)
      return () => clearTimeout(timeoutId)
    }
    
    return undefined
  }, [user, navigate])

  const toggleTheme = () => {
    setDarkMode(!darkMode)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    
    try {
      await signIn(email, password)
      // Navigation will be handled by the redirect effect
    } catch (error: any) {
      setError(error.message || 'Login failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className={`min-h-screen transition-all duration-300 ${
      darkMode 
        ? 'bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900' 
        : 'bg-gradient-to-br from-teal-50 via-cyan-50 to-purple-50'
    }`}>
      {/* Header */}
      <div className="absolute top-4 left-4 flex items-center space-x-4">
        <button
          onClick={toggleTheme}
          className={`p-2 rounded-lg transition-all duration-300 ${
            darkMode 
              ? 'bg-gray-700 text-white hover:bg-gray-600' 
              : 'bg-white text-gray-700 hover:bg-gray-100 shadow-md'
          }`}
        >
          {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
      </div>

      {/* Command Panel */}
      <div className={`fixed top-0 right-0 w-80 h-full backdrop-blur-md border-l z-20 ${
        darkMode 
          ? 'bg-black/40 border-white/10' 
          : 'bg-white/80 border-teal-200'
      }`}>
        <div className="p-6">
          <div className={`font-bold text-lg mb-8 tracking-wider ${
            darkMode ? 'text-white' : 'text-teal-800'
          }`}>COMMAND</div>
          
          {/* Tab Navigation */}
          <div className="flex mb-6">
            <button
              onClick={() => setActiveTab('Agent Login')}
              className={`flex-1 py-2 px-4 text-sm font-medium transition-all duration-300 ${
                activeTab === 'Agent Login'
                  ? darkMode ? 'bg-teal-600 text-white' : 'bg-teal-500 text-white'
                  : darkMode 
                    ? 'bg-white/10 text-gray-300 hover:bg-white/20' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Agent Login
            </button>
            <button
              onClick={() => setActiveTab('Join Forces')}
              className={`flex-1 py-2 px-4 text-sm font-medium transition-all duration-300 ${
                activeTab === 'Join Forces'
                  ? darkMode ? 'bg-teal-600 text-white' : 'bg-teal-500 text-white'
                  : darkMode 
                    ? 'bg-white/10 text-gray-300 hover:bg-white/20' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Join Forces
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className={`p-3 rounded-lg text-sm ${
                darkMode 
                  ? 'bg-red-500/20 border border-red-500 text-red-300' 
                  : 'bg-red-100 border border-red-300 text-red-600'
              }`}>
                {error}
              </div>
            )}
            <input
              type="email"
              placeholder="Agent Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isLoading}
              className={`w-full p-3 rounded-lg transition-all duration-300 disabled:opacity-50 ${
                darkMode
                  ? 'bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:border-teal-400'
                  : 'bg-white border border-gray-300 text-gray-800 placeholder-gray-500 focus:border-teal-400 focus:ring-2 focus:ring-teal-200'
              }`}
            />
            <input
              type="password"
              placeholder="Security Passphrase"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isLoading}
              className={`w-full p-3 rounded-lg transition-all duration-300 disabled:opacity-50 ${
                darkMode
                  ? 'bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:border-teal-400'
                  : 'bg-white border border-gray-300 text-gray-800 placeholder-gray-500 focus:border-teal-400 focus:ring-2 focus:ring-teal-200'
              }`}
            />
            <button 
              type="submit" 
              disabled={isLoading}
              className={`w-full py-3 rounded-lg font-semibold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${
                darkMode
                  ? 'bg-gradient-to-r from-teal-600 to-purple-600 text-white hover:from-teal-700 hover:to-purple-700'
                  : 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white hover:from-teal-600 hover:to-cyan-600 shadow-lg'
              }`}
            >
              {isLoading ? 'Authenticating...' : 'Enter Command Center'}
            </button>
          </form>

          {/* Status Indicators */}
          <div className="mt-8 space-y-2">
            <div className={`flex items-center text-sm ${
              darkMode ? 'text-green-400' : 'text-green-600'
            }`}>
              <div className={`w-2 h-2 rounded-full mr-2 ${
                darkMode ? 'bg-green-400' : 'bg-green-500'
              } animate-pulse`}></div>
              Neural Network Online
            </div>
            <div className={`flex items-center text-sm ${
              darkMode ? 'text-green-400' : 'text-green-600'
            }`}>
              <div className={`w-2 h-2 rounded-full mr-2 ${
                darkMode ? 'bg-green-400' : 'bg-green-500'
              } animate-pulse`}></div>
              Secured Connection
            </div>
            <div className={`flex items-center text-sm ${
              darkMode ? 'text-green-400' : 'text-green-600'
            }`}>
              <div className={`w-2 h-2 rounded-full mr-2 ${
                darkMode ? 'bg-green-400' : 'bg-green-500'
              } animate-pulse`}></div>
              AI Network Active
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="pr-80">
        <div className="container mx-auto px-8 py-16">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <h1 className={`text-6xl font-bold mb-4 bg-gradient-to-r ${
              darkMode 
                ? 'from-teal-400 via-cyan-400 to-purple-400' 
                : 'from-teal-600 via-cyan-600 to-purple-600'
            } bg-clip-text text-transparent`}>
              AEROS NEURAL COLLECTIVE
            </h1>
            <p className={`text-xl mb-2 flex items-center justify-center ${
              darkMode ? 'text-gray-200' : 'text-gray-700'
            }`}>
              <span className="mr-2">✨</span>
              Unified Intelligence Platform • Super Agent Group Network
              <span className="ml-2">✨</span>
            </p>
            <p className={`max-w-2xl mx-auto ${
              darkMode ? 'text-gray-300' : 'text-gray-600'
            }`}>
              Advanced Multi-Agent Neural Network • 8 Specialized Agents • 98% Success Rate
            </p>
          </div>

          {/* Network Status & Success Rate */}
          <div className="text-center mb-16">
            <h2 className={`text-3xl font-bold mb-8 tracking-wider ${
              darkMode ? 'text-white' : 'text-gray-800'
            }`}>NEURAL NETWORK STATUS</h2>
            
            {/* Success Rate Display */}
            <div className="mb-8">
              <div className={`inline-flex items-center px-8 py-4 rounded-full font-bold text-lg ${
                darkMode 
                  ? 'bg-green-500/20 border border-green-400/30 text-green-300' 
                  : 'bg-green-100 border border-green-300 text-green-700'
              }`}>
                <Activity className="w-6 h-6 mr-3" />
                98% Success Rate
                <span className={`ml-3 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  High Reliability & Performance
                </span>
              </div>
            </div>
          </div>

          {/* 8-Agent Network Visualization */}
          <div className="text-center mb-16">
            <h2 className={`text-3xl font-bold mb-12 tracking-wider ${
              darkMode ? 'text-white' : 'text-gray-800'
            }`}>8 AGENT BRAIN NETWORK</h2>
            
            <div className="relative max-w-6xl mx-auto">
              <div className="relative w-[600px] h-[600px] mx-auto">
                {/* Central Brain */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10">
                  <div className={`w-32 h-32 rounded-full flex items-center justify-center shadow-2xl ${
                    darkMode 
                      ? 'bg-gradient-to-br from-teal-500 via-cyan-500 to-purple-500' 
                      : 'bg-gradient-to-br from-teal-600 via-cyan-600 to-purple-600'
                  }`}>
                    <Brain className="w-16 h-16 text-white" />
                  </div>
                  <div className="text-center mt-4">
                    <div className={`text-3xl font-bold ${
                      darkMode ? 'text-white' : 'text-gray-800'
                    }`}>
                      AEROS
                    </div>
                    <div className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                      NEURAL COLLECTIVE
                    </div>
                  </div>
                </div>

                {/* 8 Agents in Circular Layout */}
                {/* Top */}
                <div className="absolute top-8 left-1/2 transform -translate-x-1/2">
                  <div className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg ${
                    darkMode ? 'bg-teal-500' : 'bg-teal-600'
                  }`}>
                    <Calculator className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-center mt-2">
                    <div className={`font-bold ${darkMode ? 'text-teal-300' : 'text-teal-700'}`}>ABACUS</div>
                    <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Math/Calculation</div>
                  </div>
                </div>

                {/* Top Right */}
                <div className="absolute top-20 right-20">
                  <div className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg ${
                    darkMode ? 'bg-cyan-500' : 'bg-cyan-600'
                  }`}>
                    <Brain className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-center mt-2">
                    <div className={`font-bold ${darkMode ? 'text-cyan-300' : 'text-cyan-700'}`}>DEEP RESEARCH</div>
                    <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Investigation</div>
                  </div>
                </div>

                {/* Right */}
                <div className="absolute top-1/2 right-8 transform -translate-y-1/2">
                  <div className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg ${
                    darkMode ? 'bg-purple-500' : 'bg-purple-600'
                  }`}>
                    <Cpu className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-center mt-2">
                    <div className={`font-bold ${darkMode ? 'text-purple-300' : 'text-purple-700'}`}>FULLSTACK DEV</div>
                    <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Coding/Engineering</div>
                  </div>
                </div>

                {/* Bottom Right */}
                <div className="absolute bottom-20 right-20">
                  <div className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg ${
                    darkMode ? 'bg-indigo-500' : 'bg-indigo-600'
                  }`}>
                    <Zap className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-center mt-2">
                    <div className={`font-bold ${darkMode ? 'text-indigo-300' : 'text-indigo-700'}`}>GENSPARK</div>
                    <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Research/Intelligence</div>
                  </div>
                </div>

                {/* Bottom */}
                <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
                  <div className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg ${
                    darkMode ? 'bg-pink-500' : 'bg-pink-600'
                  }`}>
                    <Target className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-center mt-2">
                    <div className={`font-bold ${darkMode ? 'text-pink-300' : 'text-pink-700'}`}>MANUS</div>
                    <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Manual Tasks</div>
                  </div>
                </div>

                {/* Bottom Left */}
                <div className="absolute bottom-20 left-20">
                  <div className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg ${
                    darkMode ? 'bg-orange-500' : 'bg-orange-600'
                  }`}>
                    <Calculator className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-center mt-2">
                    <div className={`font-bold ${darkMode ? 'text-orange-300' : 'text-orange-700'}`}>MINIMAX</div>
                    <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Optimization</div>
                  </div>
                </div>

                {/* Left */}
                <div className="absolute top-1/2 left-8 transform -translate-y-1/2">
                  <div className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg ${
                    darkMode ? 'bg-green-500' : 'bg-green-600'
                  }`}>
                    <Target className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-center mt-2">
                    <div className={`font-bold ${darkMode ? 'text-green-300' : 'text-green-700'}`}>MVP AGENT</div>
                    <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Product Focus</div>
                  </div>
                </div>

                {/* Top Left */}
                <div className="absolute top-20 left-20">
                  <div className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg ${
                    darkMode ? 'bg-blue-500' : 'bg-blue-600'
                  }`}>
                    <Activity className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-center mt-2">
                    <div className={`font-bold ${darkMode ? 'text-blue-300' : 'text-blue-700'}`}>REPORT WRITER</div>
                    <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Documentation</div>
                  </div>
                </div>

                {/* Network Connections */}
                <div className="absolute inset-0">
                  <svg className="w-full h-full">
                    <defs>
                      <linearGradient id="agentGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor={darkMode ? "rgba(20, 184, 166, 0.4)" : "rgba(6, 182, 212, 0.6)"} />
                        <stop offset="100%" stopColor={darkMode ? "rgba(147, 51, 234, 0.4)" : "rgba(147, 51, 234, 0.6)"} />
                      </linearGradient>
                    </defs>
                    {/* Radial connections from center */}
                    <circle cx="300" cy="300" r="200" stroke="url(#agentGradient)" strokeWidth="1" fill="none" opacity="0.5" />
                    <circle cx="300" cy="300" r="150" stroke="url(#agentGradient)" strokeWidth="1" fill="none" opacity="0.3" />
                    {/* Connection lines */}
                    <line x1="300" y1="300" x2="300" y2="100" stroke="url(#agentGradient)" strokeWidth="2" />
                    <line x1="300" y1="300" x2="450" y2="150" stroke="url(#agentGradient)" strokeWidth="2" />
                    <line x1="300" y1="300" x2="500" y2="300" stroke="url(#agentGradient)" strokeWidth="2" />
                    <line x1="300" y1="300" x2="450" y2="450" stroke="url(#agentGradient)" strokeWidth="2" />
                    <line x1="300" y1="300" x2="300" y2="500" stroke="url(#agentGradient)" strokeWidth="2" />
                    <line x1="300" y1="300" x2="150" y2="450" stroke="url(#agentGradient)" strokeWidth="2" />
                    <line x1="300" y1="300" x2="100" y2="300" stroke="url(#agentGradient)" strokeWidth="2" />
                    <line x1="300" y1="300" x2="150" y2="150" stroke="url(#agentGradient)" strokeWidth="2" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Call to Action */}
          <div className="text-center">
            <button className={`px-8 py-4 rounded-full font-bold text-lg transition-all duration-300 shadow-2xl ${
              darkMode
                ? 'bg-gradient-to-r from-teal-600 to-purple-600 text-white hover:from-teal-700 hover:to-purple-700'
                : 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white hover:from-teal-600 hover:to-cyan-600'
            }`}>
              ACCESS COMMAND CENTER
            </button>
            <p className={`mt-4 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Unified Intelligence Platform • Super Agent Group Network
            </p>
            
            {/* Performance Metrics */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
              <div className={`rounded-lg p-4 ${
                darkMode ? 'bg-white/5 border border-white/10' : 'bg-white/80 border border-gray-200'
              }`}>
                <div className={`font-bold mb-2 ${darkMode ? 'text-teal-400' : 'text-teal-600'}`}>8 Agents Active</div>
                <div className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Specialized cognitive domains</div>
              </div>
              <div className={`rounded-lg p-4 ${
                darkMode ? 'bg-white/5 border border-white/10' : 'bg-white/80 border border-gray-200'
              }`}>
                <div className={`font-bold mb-2 ${darkMode ? 'text-green-400' : 'text-green-600'}`}>98% Success Rate</div>
                <div className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>High reliability metrics</div>
              </div>
              <div className={`rounded-lg p-4 ${
                darkMode ? 'bg-white/5 border border-white/10' : 'bg-white/80 border border-gray-200'
              }`}>
                <div className={`font-bold mb-2 ${darkMode ? 'text-purple-400' : 'text-purple-600'}`}>&lt;2s Response</div>
                <div className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Ultra-fast processing</div>
              </div>
              <div className={`rounded-lg p-4 ${
                darkMode ? 'bg-white/5 border border-white/10' : 'bg-white/80 border border-gray-200'
              }`}>
                <div className={`font-bold mb-2 ${darkMode ? 'text-cyan-400' : 'text-cyan-600'}`}>95% Capacity</div>
                <div className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Optimal group capacity</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Attribution */}
      <div className={`absolute bottom-4 right-4 text-sm ${
        darkMode ? 'text-gray-400' : 'text-gray-600'
      }`}>
        Created by MiniMax Agent
      </div>
    </div>
  )
}

export default MainPage
