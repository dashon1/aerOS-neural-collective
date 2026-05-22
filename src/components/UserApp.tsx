import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { 
  Brain, 
  Cpu, 
  Zap, 
  Calculator, 
  Target,
  LogOut,
  User,
  Settings,
  Bell,
  Search,
  ChevronRight,
  Activity,
  Clock,
  CheckCircle,
  Plus,
  BarChart3,
  FileText
} from 'lucide-react'
import { useState, useEffect } from 'react'

// Type definitions
interface Agent {
  id: string
  agent_name: string
  description: string
  capability_keywords: string[]
  is_active: boolean
  api_endpoint: string
  pricing_model: string
  created_at: string
}

interface Task {
  id: string
  user_id: string
  task_content: string
  selected_agent: string
  status: 'pending' | 'in_progress' | 'completed' | 'failed'
  priority: 'low' | 'normal' | 'high'
  estimated_cost: number
  created_at: string
  updated_at: string
}

interface UserStats {
  activeAgents: number
  tasksCompleted: number
  creditsAvailable: number
  avgResponseTime: string
}

const UserApp = () => {
  const navigate = useNavigate()
  const { user, signOut } = useAuth()
  const [activeAgent, setActiveAgent] = useState<string | null>(null)
  const [agents, setAgents] = useState<Agent[]>([])
  const [recentTasks, setRecentTasks] = useState<(Task & { agent_response?: string; time_ago?: string })[]>([])
  const [userStats, setUserStats] = useState<UserStats>({
    activeAgents: 0,
    tasksCompleted: 0,
    creditsAvailable: 0,
    avgResponseTime: '0s'
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load agents from database
  const loadAgents = async () => {
    try {
      const { data, error } = await supabase
        .from('agent_capabilities')
        .select('*')
        .eq('is_active', true)
        .order('agent_name')

      if (error) throw error
      setAgents(data || [])
    } catch (err) {
      console.error('Error loading agents:', err)
      setError('Failed to load agents')
    }
  }

  // Load recent tasks for current user
  const loadRecentTasks = async () => {
    if (!user) return

    try {
      const { data: tasks, error: tasksError } = await supabase
        .from('tasks')
        .select(`
          *,
          task_results (
            agent_response,
            processing_time_ms,
            created_at
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10)

      if (tasksError) throw tasksError

      // Process tasks to add time_ago and format data
      const processedTasks = (tasks || []).map(task => {
        const now = new Date()
        const createdAt = new Date(task.created_at)
        const diffInMinutes = Math.floor((now.getTime() - createdAt.getTime()) / (1000 * 60))
        
        let timeAgo = ''
        if (diffInMinutes < 1) {
          timeAgo = 'Just now'
        } else if (diffInMinutes < 60) {
          timeAgo = `${diffInMinutes} minutes ago`
        } else if (diffInMinutes < 1440) {
          const hours = Math.floor(diffInMinutes / 60)
          timeAgo = `${hours} hour${hours > 1 ? 's' : ''} ago`
        } else {
          const days = Math.floor(diffInMinutes / 1440)
          timeAgo = `${days} day${days > 1 ? 's' : ''} ago`
        }

        return {
          ...task,
          time_ago: timeAgo,
          agent_response: task.task_results?.[0]?.agent_response || 'Processing...'
        }
      })

      setRecentTasks(processedTasks)
    } catch (err) {
      console.error('Error loading recent tasks:', err)
      setError('Failed to load recent tasks')
    }
  }

  // Load user statistics
  const loadUserStats = async () => {
    if (!user) return

    try {
      // Get user profile data
      const { data: profileData, error: profileError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (profileError && profileError.code !== 'PGRST116') {
        throw profileError
      }

      // Get active agents count
      const { count: activeAgentsCount } = await supabase
        .from('agent_capabilities')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true)

      // Get average response time from recent tasks
      const { data: responseTimeData } = await supabase
        .from('task_results')
        .select('processing_time_ms')
        .not('processing_time_ms', 'is', null)
        .order('created_at', { ascending: false })
        .limit(50)

      let avgResponseTime = '0s'
      if (responseTimeData && responseTimeData.length > 0) {
        const avgMs = responseTimeData.reduce((sum, item) => sum + (item.processing_time_ms || 0), 0) / responseTimeData.length
        if (avgMs < 1000) {
          avgResponseTime = `${Math.round(avgMs)}ms`
        } else {
          avgResponseTime = `${(avgMs / 1000).toFixed(1)}s`
        }
      }

      const profile = profileData || {
        total_tasks_completed: 0,
        usage_count: 0,
        monthly_limit: 100
      }

      setUserStats({
        activeAgents: activeAgentsCount || 0,
        tasksCompleted: profile.total_tasks_completed || 0,
        creditsAvailable: Math.max(0, (profile.monthly_limit || 100) - (profile.usage_count || 0)),
        avgResponseTime
      })
    } catch (err) {
      console.error('Error loading user stats:', err)
      setError('Failed to load user statistics')
    }
  }

  // Create new task
  const createNewTask = async (taskContent: string, selectedAgent: string) => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('tasks')
        .insert({
          user_id: user.id,
          task_content: taskContent,
          selected_agent: selectedAgent,
          status: 'pending',
          priority: 'normal'
        })
        .select()
        .single()

      if (error) throw error

      // Refresh recent tasks after creating new one
      await loadRecentTasks()
      await loadUserStats()

      return data
    } catch (err) {
      console.error('Error creating task:', err)
      throw err
    }
  }

  // Handle quick action clicks
  const handleNewTask = () => {
    const taskContent = prompt('Enter your task description:')
    if (!taskContent) return

    const agent = agents.length > 0 ? agents[0]?.agent_name || 'general' : 'general'
    createNewTask(taskContent, agent)
      .then(() => {
        alert('Task created successfully!')
      })
      .catch((err) => {
        alert('Failed to create task: ' + err.message)
      })
  }

  const handleViewAnalytics = () => {
    navigate('/analytics')
  }

  const handleSettings = () => {
    navigate('/settings')
  }

  // Initialize data on component mount
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true)
      try {
        await Promise.all([
          loadAgents(),
          loadRecentTasks(),
          loadUserStats()
        ])
      } catch (err) {
        console.error('Error initializing data:', err)
      } finally {
        setLoading(false)
      }
    }

    if (user) {
      initializeData()
    } else {
      setLoading(false)
    }
  }, [user])

  // Agent icon mapping
  const getAgentIcon = (agentName: string) => {
    const iconMap: Record<string, any> = {
      'abacus': Calculator,
      'manus': Cpu,
      'genspark': Zap,
      'minimax': Target,
      'deep_research': Search,
      'fullstack_dev': FileText,
      'mvp_agent': Activity,
      'report_writer': BarChart3
    }
    return iconMap[agentName] || Brain
  }

  // Agent color mapping
  const getAgentColor = (agentName: string) => {
    const colorMap: Record<string, string> = {
      'abacus': 'from-green-400 to-emerald-500',
      'manus': 'from-cyan-400 to-blue-500',
      'genspark': 'from-pink-400 to-purple-500',
      'minimax': 'from-purple-400 to-indigo-500',
      'deep_research': 'from-orange-400 to-red-500',
      'fullstack_dev': 'from-blue-400 to-indigo-500',
      'mvp_agent': 'from-teal-400 to-green-500',
      'report_writer': 'from-yellow-400 to-orange-500'
    }
    return colorMap[agentName] || 'from-gray-400 to-gray-500'
  }

  const handleLogoClick = () => {
    navigate('/')
  }

  const handleSignOut = async () => {
    try {
      await signOut()
      navigate('/')
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center space-x-8">
            <button 
              onClick={handleLogoClick}
              className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent hover:from-blue-700 hover:to-purple-700 transition-all duration-200 cursor-pointer"
            >
              ARA M5
            </button>
            <nav className="hidden md:flex space-x-6">
              <a href="#" className="text-blue-600 font-medium border-b-2 border-blue-600 pb-1">Dashboard</a>
              <a href="#" className="text-gray-600 hover:text-gray-900">Agents</a>
              <a href="#" className="text-gray-600 hover:text-gray-900">Tasks</a>
              <a href="#" className="text-gray-600 hover:text-gray-900">History</a>
              <a href="#" className="text-gray-600 hover:text-gray-900">Settings</a>
            </nav>
          </div>
          <div className="flex items-center space-x-4">
            <button className="p-2 text-gray-600 hover:text-gray-900">
              <Search className="w-5 h-5" />
            </button>
            <button className="p-2 text-gray-600 hover:text-gray-900">
              <Bell className="w-5 h-5" />
            </button>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <User className="w-4 h-4" />
              <span>{user?.email || 'user@example.com'}</span>
            </div>
            <button 
              onClick={handleSignOut}
              className="flex items-center text-gray-600 hover:text-red-600 transition-colors"
            >
              <LogOut className="w-4 h-4 mr-1" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-6">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to ARA M5</h1>
          <p className="text-gray-600">Your AI agent collective is ready to assist you</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Active Agents</p>
                <p className="text-2xl font-bold text-gray-900">{userStats.activeAgents}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Brain className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Tasks Completed</p>
                <p className="text-2xl font-bold text-gray-900">{userStats.tasksCompleted}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Credits Available</p>
                <p className="text-2xl font-bold text-gray-900">{userStats.creditsAvailable}</p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-full">
                <Calculator className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Avg Response Time</p>
                <p className="text-2xl font-bold text-gray-900">{userStats.avgResponseTime}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <Activity className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Available Agents */}
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Available Agents</h2>
            {error && (
              <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                {error}
              </div>
            )}
            <div className="space-y-4">
              {agents.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Brain className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No agents available</p>
                </div>
              ) : (
                agents.map((agent) => {
                  const IconComponent = getAgentIcon(agent.agent_name);
                  const agentColor = getAgentColor(agent.agent_name);
                  return (
                    <div 
                      key={agent.id} 
                      className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                      onClick={() => setActiveAgent(activeAgent === agent.id ? null : agent.id)}
                    >
                      <div className="flex items-center space-x-4">
                        <div className={`p-3 rounded-full bg-gradient-to-br ${agentColor}`}>
                          <IconComponent className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900 capitalize">{agent.agent_name.replace('_', ' ')}</h3>
                          <p className="text-sm text-gray-600">{agent.description}</p>
                          {activeAgent === agent.id && (
                            <div className="mt-2">
                              <p className="text-xs text-gray-500 mb-1">Capabilities:</p>
                              <div className="flex flex-wrap gap-1">
                                {agent.capability_keywords.map((capability, index) => (
                                  <span key={index} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded capitalize">
                                    {capability}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Recent Tasks */}
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Tasks</h2>
            <div className="space-y-4">
              {recentTasks.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Clock className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No recent tasks</p>
                  <button 
                    onClick={handleNewTask}
                    className="mt-2 text-blue-600 hover:text-blue-800 underline"
                  >
                    Create your first task
                  </button>
                </div>
              ) : (
                recentTasks.map((task) => (
                  <div key={task.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-medium text-gray-900">{task.task_content.slice(0, 60)}{task.task_content.length > 60 ? '...' : ''}</h3>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        task.status === 'completed' ? 'bg-green-100 text-green-800' :
                        task.status === 'in_progress' ? 'bg-yellow-100 text-yellow-800' :
                        task.status === 'failed' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {task.status === 'completed' ? 'Completed' :
                         task.status === 'in_progress' ? 'In Progress' : 
                         task.status === 'failed' ? 'Failed' : 'Pending'}
                      </span>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <span className="flex items-center capitalize">
                        <Brain className="w-3 h-3 mr-1" />
                        {task.selected_agent?.replace('_', ' ') || 'Unknown'}
                      </span>
                      <span className="flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        {task.time_ago}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      {task.agent_response || 'Waiting for response...'}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button 
              onClick={handleNewTask}
              className="p-6 bg-gradient-to-br from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-300"
            >
              <Plus className="w-8 h-8 mb-2" />
              <h3 className="font-semibold mb-1">New Task</h3>
              <p className="text-sm text-blue-100">Create a new task for your agents</p>
            </button>
            <button 
              onClick={handleViewAnalytics}
              className="p-6 bg-gradient-to-br from-green-500 to-emerald-600 text-white rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all duration-300"
            >
              <Activity className="w-8 h-8 mb-2" />
              <h3 className="font-semibold mb-1">View Analytics</h3>
              <p className="text-sm text-green-100">Check your productivity insights</p>
            </button>
            <button 
              onClick={handleSettings}
              className="p-6 bg-gradient-to-br from-purple-500 to-pink-600 text-white rounded-lg hover:from-purple-600 hover:to-pink-700 transition-all duration-300"
            >
              <Settings className="w-8 h-8 mb-2" />
              <h3 className="font-semibold mb-1">Settings</h3>
              <p className="text-sm text-purple-100">Configure your preferences</p>
            </button>
          </div>
        </div>
      </main>

      {/* Footer Attribution */}
      <div className="fixed bottom-4 right-4 text-sm text-gray-400">
        Created by MiniMax Agent
      </div>
    </div>
  );
};

export default UserApp;