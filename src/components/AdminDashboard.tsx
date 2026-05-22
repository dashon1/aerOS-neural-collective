import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useEffect, useState } from 'react'

// Define User type
interface User {
  id: string;
  name: string;
  full_name?: string;
  email: string;
  role: string;
  status: string;
  lastActive: string;
  total_credits?: number;
}
import { 
  Users, 
  Activity, 
  DollarSign, 
  Settings,
  Search,
  LogOut,
  Edit,
  X,
  Save,
  Brain,
  Zap,
  Target,
  Mic,
  Play,
  Settings as SettingsIcon,
  CheckCircle,
  Send,
  RotateCcw,
  Volume2,
  PenTool,
  Briefcase,
  Code,
  Database,
  Rocket,
  DollarSign as DollarSignIcon,
  Download
} from 'lucide-react'

// TypeScript declarations for Web Speech API
declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}

interface Task {
  id: string
  task_content: string
  selected_agent: string
  status: string
  created_at: string
  updated_at: string
  user_email: string
  priority?: string
}

interface Agent {
  name: string
  role: string
  efficiency: string
  response_time: string
  specializations: string[]
  color: string
  icon: any
  status: string
  active: boolean
}

const AdminDashboard = () => {
  const navigate = useNavigate()
  const { user, signOut } = useAuth()
  
  // State management
  const [activeTab, setActiveTab] = useState('Command')
  const [recentTasks, setRecentTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [showUserModal, setShowUserModal] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [newUser, setNewUser] = useState({ email: '', full_name: '', total_credits: 1000 })
  const [missionBriefing, setMissionBriefing] = useState('')
  const [priority, setPriority] = useState('High Priority')
  const [agentSelection, setAgentSelection] = useState('Auto-Collective')

  const [showDeployModal, setShowDeployModal] = useState(false)
  const [selectedCollective, setSelectedCollective] = useState('')
  const [computeAllocation, setComputeAllocation] = useState('High Performance')
  const [privacyLevel, setPrivacyLevel] = useState('Encrypted')
  const [missionFocus, setMissionFocus] = useState('')
  
  // Voice recognition state
  const [transcript, setTranscript] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [voiceReady, setVoiceReady] = useState(false)
  const [micAccess, setMicAccess] = useState(false)
  const [speechRecognition, setSpeechRecognition] = useState<any | null>(null)
  const [audioVisualizer, setAudioVisualizer] = useState(false)
  
  // Text-to-speech state
  const [voiceSettings, setVoiceSettings] = useState({
    voice: 'Microsoft David',
    rate: 1.0,
    volume: 100
  })
  const [aiResponses, setAiResponses] = useState<string[]>([])
  const [latestResponse, setLatestResponse] = useState('')
  const [responseHistory, setResponseHistory] = useState<Array<{
    id: string;
    message: string;
    timestamp: string;
    provider: string;
  }>>([])
  
  // Analytics state
  const [analyticsTab, setAnalyticsTab] = useState('Overview')
  
  // Mastery state
  const [masteryTab, setMasteryTab] = useState('Tutorial')
  const [completedTutorials] = useState<string[]>(['getting-started', 'voice-commands'])
  const [unlockedAchievements] = useState<string[]>(['first-task', 'voice-pioneer'])
  const [skillLevels] = useState({
    'command-control': 5,
    'voice-interaction': 3,
    'collective-management': 4,
    'analytics-interpretation': 2,
    'mission-planning': 1
  })
  
  // History state
  const [historyTab, setHistoryTab] = useState('Timeline')
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('All')
  const [filterAgent, setFilterAgent] = useState('All')
  const [dateRange, setDateRange] = useState('7d')
  
  // Analytics data
  const analyticsData = {
    systemStats: {
      activeCollectives: 5,
      successRate: 98,
      responseTime: '<2s',
      totalTasks: 8,
      completionRate: 100.0,
      totalCost: 0.0000,
      activeAgents: 2,
      creditsUsed: 97,
      creditsTotal: 100
    },
    taskStatus: [
      { status: 'Completed', count: 8, color: 'bg-green-500' },
      { status: 'Processing', count: 0, color: 'bg-blue-500' },
      { status: 'Pending', count: 0, color: 'bg-orange-500' },
      { status: 'Failed', count: 0, color: 'bg-red-500' }
    ],
    agentUsage: [
      { name: 'Genspark', tasks: 7, color: 'bg-blue-500' },
      { name: 'Minimax', tasks: 1, color: 'bg-green-500' }
    ],
    dailyActivity: [
      { day: 'Sat', tasks: 0 },
      { day: 'Sun', tasks: 1 },
      { day: 'Mon', tasks: 0 },
      { day: 'Tue', tasks: 1 },
      { day: 'Wed', tasks: 0 },
      { day: 'Thu', tasks: 1 },
      { day: 'Fri', tasks: 2 }
    ]
  }

  // History data
  const historyData = [
    {
      id: '1',
      task_content: 'Create a comprehensive market analysis for Q4 2024',
      selected_agent: 'Genspark',
      status: 'Completed',
      created_at: '2024-12-13T14:30:00Z',
      updated_at: '2024-12-13T14:45:00Z',
      user_email: 'ara-m5admin@gmail.com',
      priority: 'High',
      duration: '15 min',
      cost: 0.0025,
      tags: ['research', 'analysis', 'market']
    },
    {
      id: '2',
      task_content: 'Deploy Creative & Content collective for brand strategy',
      selected_agent: 'Minimax',
      status: 'Completed',
      created_at: '2024-12-13T13:15:00Z',
      updated_at: '2024-12-13T13:22:00Z',
      user_email: 'ara-m5admin@gmail.com',
      priority: 'Medium',
      duration: '7 min',
      cost: 0.0012,
      tags: ['deployment', 'creative', 'strategy']
    },
    {
      id: '3',
      task_content: 'Voice command: Generate financial projections for startup',
      selected_agent: 'Genspark',
      status: 'Processing',
      created_at: '2024-12-13T15:10:00Z',
      updated_at: '2024-12-13T15:10:00Z',
      user_email: 'ara-m5admin@gmail.com',
      priority: 'High',
      duration: 'In Progress',
      cost: 0.0000,
      tags: ['voice', 'finance', 'projections']
    },
    {
      id: '4',
      task_content: 'Research competitor pricing strategies in AI market',
      selected_agent: 'Genspark',
      status: 'Completed',
      created_at: '2024-12-12T16:45:00Z',
      updated_at: '2024-12-12T17:20:00Z',
      user_email: 'ara-m5admin@gmail.com',
      priority: 'Medium',
      duration: '35 min',
      cost: 0.0089,
      tags: ['research', 'competitor', 'pricing']
    },
    {
      id: '5',
      task_content: 'Voice input: Create pitch deck for Aries DNA project',
      selected_agent: 'Genspark',
      status: 'Failed',
      created_at: '2024-12-13T11:30:00Z',
      updated_at: '2024-12-13T11:35:00Z',
      user_email: 'ara-m5admin@gmail.com',
      priority: 'Low',
      duration: '5 min',
      cost: 0.0000,
      tags: ['voice', 'presentation', 'project']
    }
  ]

  // Mastery tutorial data
  const tutorials = [
    {
      id: 'getting-started',
      title: 'Getting Started with AEROS',
      description: 'Learn the basics of navigating the neural collective interface',
      duration: '5 min',
      difficulty: 'Beginner',
      completed: completedTutorials.includes('getting-started'),
      rewards: { xp: 100, badge: 'pioneer' }
    },
    {
      id: 'voice-commands',
      title: 'Voice Command Mastery',
      description: 'Master the voice interface and speech-to-text capabilities',
      duration: '8 min',
      difficulty: 'Beginner',
      completed: completedTutorials.includes('voice-commands'),
      rewards: { xp: 150, badge: 'voice-master' }
    },
    {
      id: 'collective-deployment',
      title: 'Deploying Agent Collectives',
      description: 'Learn to deploy and manage specialized agent collectives',
      duration: '12 min',
      difficulty: 'Intermediate',
      completed: completedTutorials.includes('collective-deployment'),
      rewards: { xp: 250, badge: 'collective-commander' }
    },
    {
      id: 'advanced-analytics',
      title: 'Advanced Analytics Reading',
      description: 'Interpret complex analytics and optimize agent performance',
      duration: '15 min',
      difficulty: 'Advanced',
      completed: completedTutorials.includes('advanced-analytics'),
      rewards: { xp: 400, badge: 'analytics-expert' }
    }
  ]

  const achievements = [
    {
      id: 'first-task',
      title: 'First Command',
      description: 'Complete your first task through the command interface',
      icon: '🎯',
      unlocked: unlockedAchievements.includes('first-task'),
      rarity: 'Common',
      progress: 1,
      maxProgress: 1
    },
    {
      id: 'voice-pioneer',
      title: 'Voice Pioneer',
      description: 'Use voice commands to complete 10 tasks',
      icon: '🎤',
      unlocked: unlockedAchievements.includes('voice-pioneer'),
      rarity: 'Uncommon',
      progress: 10,
      maxProgress: 10
    },
    {
      id: 'collective-master',
      title: 'Collective Master',
      description: 'Deploy all 5 specialized agent collectives',
      icon: '🧠',
      unlocked: false,
      rarity: 'Rare',
      progress: 3,
      maxProgress: 5
    },
    {
      id: 'task-crusher',
      title: 'Task Crusher',
      description: 'Complete 100 tasks with 100% success rate',
      icon: '⚡',
      unlocked: false,
      rarity: 'Epic',
      progress: 8,
      maxProgress: 100
    },
    {
      id: 'analytics-guru',
      title: 'Analytics Guru',
      description: 'Reach expert level in analytics interpretation',
      icon: '📊',
      unlocked: false,
      rarity: 'Legendary',
      progress: 2,
      maxProgress: 5
    }
  ]

  const skillTrees = [
    {
      id: 'command-control',
      name: 'Command Control',
      level: skillLevels['command-control'],
      maxLevel: 10,
      description: 'Master the command interface and direct agent operations',
      skills: [
        { name: 'Basic Commands', level: 5, unlocked: true },
        { name: 'Advanced Routing', level: 3, unlocked: true },
        { name: 'Multi-Agent Coordination', level: 2, unlocked: true },
        { name: 'Neural Network Optimization', level: 0, unlocked: false }
      ]
    },
    {
      id: 'voice-interaction',
      name: 'Voice Interaction',
      level: skillLevels['voice-interaction'],
      maxLevel: 10,
      description: 'Develop expertise in voice-based agent control',
      skills: [
        { name: 'Voice Recognition', level: 4, unlocked: true },
        { name: 'Speech Synthesis', level: 3, unlocked: true },
        { name: 'Multi-Language Support', level: 1, unlocked: true },
        { name: 'Voice Analytics', level: 0, unlocked: false }
      ]
    },
    {
      id: 'collective-management',
      name: 'Collective Management',
      level: skillLevels['collective-management'],
      maxLevel: 10,
      description: 'Learn to deploy and optimize agent collectives',
      skills: [
        { name: 'Basic Deployment', level: 5, unlocked: true },
        { name: 'Resource Allocation', level: 3, unlocked: true },
        { name: 'Performance Monitoring', level: 2, unlocked: true },
        { name: 'Dynamic Scaling', level: 0, unlocked: false }
      ]
    }
  ]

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

  // Agent data based on screenshots
  const agents: Agent[] = [
    {
      name: 'Abacus Agent',
      role: 'Advanced Analytics & Data Intelligence',
      efficiency: '98%',
      response_time: '~1s',
      specializations: ['Financial Modeling', 'Risk Assessment', 'Data Analytics'],
      color: 'from-green-400 to-emerald-500',
      icon: Target,
      status: 'ACTIVE',
      active: true
    },
    {
      name: 'Deep_research Agent',
      role: 'Investigative Insights & Complex Analysis',
      efficiency: '96%',
      response_time: '~1.2s',
      specializations: ['Market Research', 'Competitive Analysis', 'Deep Investigation'],
      color: 'from-blue-400 to-cyan-500',
      icon: Search,
      status: 'ACTIVE',
      active: true
    },
    {
      name: 'Fullstack_dev Agent',
      role: 'Web Application Development & Architecture',
      efficiency: '92%',
      response_time: '~1.5s',
      specializations: ['Web Development', 'System Architecture', 'API Design'],
      color: 'from-purple-400 to-indigo-500',
      icon: Settings,
      status: 'ACTIVE',
      active: true
    },
    {
      name: 'Genspark Agent',
      role: 'Research & Intelligence Specialist',
      efficiency: '91%',
      response_time: '~1.8s',
      specializations: ['Intelligence Analysis', 'Research Reports', 'Data Synthesis'],
      color: 'from-teal-400 to-cyan-500',
      icon: Brain,
      status: 'ACTIVE',
      active: true
    },
    {
      name: 'Manus Agent',
      role: 'Enterprise Integration & Automation',
      efficiency: '94%',
      response_time: '~1.1s',
      specializations: ['Business Operations', 'Process Optimization', 'Automation'],
      color: 'from-orange-400 to-red-500',
      icon: SettingsIcon,
      status: 'ACTIVE',
      active: true
    },
    {
      name: 'Minimax Agent',
      role: 'Creative Content & Media Generation',
      efficiency: '97%',
      response_time: '~1.3s',
      specializations: ['Creative Solutions', 'Content Generation', 'Media Production'],
      color: 'from-pink-400 to-purple-500',
      icon: Zap,
      status: 'ACTIVE',
      active: true
    },
    {
      name: 'Mvp_agent',
      role: 'Startup Product Development & Validation',
      efficiency: '89%',
      response_time: '~2.1s',
      specializations: ['Startup Strategy', 'Product Development', 'Market Validation'],
      color: 'from-cyan-400 to-blue-500',
      icon: Target,
      status: 'ACTIVE',
      active: true
    },
    {
      name: 'Report_writer Agent',
      role: 'Professional Documentation & Writing',
      efficiency: '93%',
      response_time: '~1.4s',
      specializations: ['Documentation', 'Technical Writing', 'Report Generation'],
      color: 'from-indigo-400 to-purple-500',
      icon: Edit,
      status: 'ACTIVE',
      active: true
    }
  ]

  // Mock task history data based on screenshots
  const mockTasks: Task[] = [
    {
      id: 'task_1',
      task_content: 'DEBUG: Voice task pipeline test',
      selected_agent: 'genspark',
      status: 'completed',
      created_at: '2025-12-12T10:00:00Z',
      updated_at: '2025-12-12T10:02:00Z',
      user_email: 'ara-m5admin@gmail.com',
      priority: 'High'
    },
    {
      id: 'task_2',
      task_content: 'self correct this app',
      selected_agent: 'minimax',
      status: 'completed',
      created_at: '2025-12-12T09:30:00Z',
      updated_at: '2025-12-12T09:35:00Z',
      user_email: 'ara-m5admin@gmail.com',
      priority: 'Medium'
    },
    {
      id: 'task_3',
      task_content: 'go to Google and take a screenshot',
      selected_agent: 'fullstack_dev',
      status: 'completed',
      created_at: '2025-12-12T08:45:00Z',
      updated_at: '2025-12-12T08:50:00Z',
      user_email: 'ara-m5admin@gmail.com',
      priority: 'Low'
    }
  ]

  const handleDeployAgent = (agentName: string) => {
    console.log(`Deploying agent: ${agentName}`)
    // Here you would implement actual agent deployment logic
    alert(`Deploying ${agentName}...`)
  }

  const handleDeployToNeuralCollective = () => {
    if (!missionBriefing.trim()) {
      alert('Please enter a mission briefing')
      return
    }
    console.log('Deploying to Neural Collective:', {
      briefing: missionBriefing,
      priority,
      agentSelection
    })
    alert('Deploying to Neural Collective...')
  }

  const handleRefreshTasks = () => {
    setLoading(true)
    // Simulate refresh
    setTimeout(() => {
      setLoading(false)
    }, 1000)
  }

  // Fetch dashboard data
  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      
      // Mock data for now
      setRecentTasks(mockTasks)
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const timeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return 'about 1 hour ago'
    if (diffInHours < 24) return `about ${diffInHours} hours ago`
    const diffInDays = Math.floor(diffInHours / 24)
    return `about ${diffInDays} days ago`
  }

  // Voice Recognition Setup
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition
      const recognition = new SpeechRecognition()
      
      recognition.continuous = true
      recognition.interimResults = true
      recognition.lang = 'en-US'
      
      recognition.onstart = () => {
        setIsRecording(true)
        setAudioVisualizer(true)
      }
      
      recognition.onresult = (event: any) => {
        let finalTranscript = ''
        let interimTranscript = ''
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript
          if (event.results[i].isFinal) {
            finalTranscript += transcript
          } else {
            interimTranscript += transcript
          }
        }
        
        setTranscript(finalTranscript || interimTranscript)
      }
      
      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error)
        setIsRecording(false)
        setAudioVisualizer(false)
      }
      
      recognition.onend = () => {
        setIsRecording(false)
        setAudioVisualizer(false)
      }
      
      setSpeechRecognition(recognition)
      setVoiceReady(true)
      setMicAccess(true)
    }
  }, [])

  // Voice Recognition Handlers
  const startRecording = () => {
    if (speechRecognition && !isRecording) {
      setTranscript('')
      speechRecognition.start()
    }
  }

  const stopRecording = () => {
    if (speechRecognition && isRecording) {
      speechRecognition.stop()
    }
  }

  const handleVoiceToggle = () => {
    if (isRecording) {
      stopRecording()
    } else {
      startRecording()
    }
  }

  // Text-to-Speech Handlers
  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = voiceSettings.rate
      utterance.volume = voiceSettings.volume / 100
      
      // Find and set the selected voice
      const voices = speechSynthesis.getVoices()
      const selectedVoice = voices.find(voice => 
        voice.name.includes(voiceSettings.voice) || voice.name.includes('David')
      )
      if (selectedVoice) {
        utterance.voice = selectedVoice
      }
      
      speechSynthesis.speak(utterance)
    }
  }

  const testVoice = () => {
    speakText('This is a test of the voice synthesis system. How does it sound?')
  }

  const handleVoiceSubmit = async () => {
    if (transcript.trim()) {
      try {
        // Add to response history
        const newResponse = {
          id: Date.now().toString(),
          message: `Your voice command "${transcript}" has been received and is being processed by our AI agents. Please wait for the response...`,
          timestamp: new Date().toLocaleTimeString(),
          provider: 'Neural Collective Router'
        }
        setResponseHistory(prev => [newResponse, ...prev])
        
        // Simulate AI processing
        setTimeout(() => {
          const aiResponse = `Processing voice command: "${transcript}". Task created and assigned to appropriate agents.`
          setAiResponses(prev => [aiResponse, ...prev])
          setLatestResponse(aiResponse)
          
          const completedResponse = {
            id: (Date.now() + 1).toString(),
            message: `Voice task completed: ${transcript}`,
            timestamp: new Date().toLocaleTimeString(),
            provider: 'genspark'
          }
          setResponseHistory(prev => [completedResponse, ...prev])
        }, 2000)
        
        setTranscript('')
      } catch (error) {
        console.error('Error processing voice command:', error)
      }
    }
  }

  const renderAnalyticsTab = () => (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-teal-500/10 to-cyan-500/10 backdrop-blur-sm rounded-lg p-6 border border-teal-500/20">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white mb-2">Welcome to the Command Center</h2>
            <div className="flex items-center space-x-6 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-green-400">Super Agent Group Online</span>
              </div>
              <span className="text-gray-400">98% Success Rate</span>
              <span className="text-gray-400">&lt;2s Response Time</span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-400">Credits</div>
            <div className="text-lg font-bold text-white">{analyticsData.systemStats.creditsUsed}/{analyticsData.systemStats.creditsTotal}</div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white/5 backdrop-blur-sm rounded-lg p-6 border border-white/10">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <Activity className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Total Tasks</p>
              <p className="text-2xl font-bold text-white">{analyticsData.systemStats.totalTasks}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white/5 backdrop-blur-sm rounded-lg p-6 border border-white/10">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-500/20 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Completion Rate</p>
              <p className="text-2xl font-bold text-white">{analyticsData.systemStats.completionRate}%</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white/5 backdrop-blur-sm rounded-lg p-6 border border-white/10">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-500/20 rounded-lg">
              <DollarSignIcon className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Total Cost</p>
              <p className="text-2xl font-bold text-white">${analyticsData.systemStats.totalCost.toFixed(4)}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white/5 backdrop-blur-sm rounded-lg p-6 border border-white/10">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-orange-500/20 rounded-lg">
              <Users className="w-6 h-6 text-orange-400" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Active Agents</p>
              <p className="text-2xl font-bold text-white">{analyticsData.systemStats.activeAgents}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Sub-Tabs */}
      <div className="bg-white/5 backdrop-blur-sm rounded-lg border border-white/10">
        <div className="flex border-b border-white/10">
          {['Overview', 'Agents', 'Trends'].map((tab) => (
            <button
              key={tab}
              onClick={() => setAnalyticsTab(tab)}
              className={`px-6 py-3 text-sm font-medium transition-all ${
                analyticsTab === tab
                  ? 'text-orange-400 border-b-2 border-orange-400'
                  : 'text-gray-400 hover:text-gray-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        
        <div className="p-6">
          {analyticsTab === 'Overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Task Status Distribution */}
              <div className="bg-gray-800/30 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Task Status Distribution</h3>
                <div className="flex items-center justify-center">
                  <div className="relative">
                    {/* Simple donut chart visualization */}
                    <div className="w-32 h-32 rounded-full bg-green-500 flex items-center justify-center">
                      <div className="w-24 h-24 rounded-full bg-gray-900 flex items-center justify-center">
                        <span className="text-white font-bold">8</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  {analyticsData.taskStatus.map((item, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full ${item.color}`}></div>
                      <span className="text-gray-300 text-sm">{item.status} ({item.count})</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Agent Usage */}
              <div className="bg-gray-800/30 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Agent Usage</h3>
                <div className="space-y-4">
                  {analyticsData.agentUsage.map((agent, index) => (
                    <div key={index}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-300 text-sm">{agent.name}</span>
                        <span className="text-gray-300 text-sm">{agent.tasks} tasks</span>
                      </div>
                      <div className="w-full bg-gray-600 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${agent.color}`}
                          style={{ width: `${(agent.tasks / 7) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          
          {analyticsTab === 'Agents' && (
            <div className="bg-gray-800/30 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Agent Performance Details</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {analyticsData.agentUsage.map((agent, index) => (
                  <div key={index} className="bg-gray-900/50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-white font-medium">{agent.name}</h4>
                      <span className="text-gray-400 text-sm">{agent.tasks} Tasks Handled</span>
                    </div>
                    <div className="relative">
                      <div className="flex items-end space-x-2 h-32">
                        {[...Array(7)].map((_, i) => (
                          <div
                            key={i}
                            className={`w-8 ${agent.color} rounded-t`}
                            style={{ height: `${(i < agent.tasks ? 100 : 20)}%` }}
                          ></div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {analyticsTab === 'Trends' && (
            <div className="bg-gray-800/30 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Daily Activity Trends</h3>
              <div className="space-y-4">
                <div className="flex items-end space-x-2 h-40">
                  {analyticsData.dailyActivity.map((day, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center">
                      <div className="w-full bg-gradient-to-t from-blue-500 to-cyan-400 rounded-t relative" style={{ height: `${day.tasks * 40}px` }}>
                        <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-white text-xs font-medium">
                          {day.tasks}
                        </div>
                      </div>
                      <div className="text-gray-400 text-xs mt-2">{day.day}</div>
                    </div>
                  ))}
                </div>
                <div className="text-center text-gray-400 text-sm">Tasks Created (Last 7 Days)</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  const collectives = [
    {
      id: 'research',
      name: 'Research & Intelligence',
      description: 'Elite intelligence gathering and market analysis specialists delivering actionable insights.',
      icon: Brain,
      color: 'from-blue-500 to-cyan-500',
      power: 98,
      agents: 8,
      mode: 'Collective Mode',
      specializations: [
        { name: 'Market Research', progress: 98 },
        { name: 'Competitive Analysis', progress: 95 },
        { name: 'Data Mining', progress: 97 }
      ],
      capabilities: ['Market Intelligence', 'Competitive Analysis', 'Data Mining', '+2 more']
    },
    {
      id: 'creative',
      name: 'Creative & Content',
      description: 'Master creators delivering exceptional content across all mediums and platforms.',
      icon: PenTool,
      color: 'from-emerald-500 to-green-500',
      power: 95,
      agents: 12,
      mode: 'Collective Mode',
      specializations: [
        { name: 'Content Writing', progress: 97 },
        { name: 'Visual Design', progress: 95 },
        { name: 'Brand Strategy', progress: 93 }
      ],
      capabilities: ['Content Creation', 'Visual Design', 'Video Production', '+3 more']
    },
    {
      id: 'business',
      name: 'Business & Strategy',
      description: 'Strategic planners and business analysts driving growth and operational excellence.',
      icon: Briefcase,
      color: 'from-amber-500 to-orange-500',
      power: 99,
      agents: 10,
      mode: 'Collective Mode',
      specializations: [
        { name: 'Strategic Planning', progress: 99 },
        { name: 'Financial Modeling', progress: 94 },
        { name: 'Operations Analysis', progress: 96 }
      ],
      capabilities: ['Strategic Planning', 'Financial Modeling', 'Operations Analysis', '+1 more']
    },
    {
      id: 'technical',
      name: 'Technical & Development',
      description: 'Full-stack developers and system architects building scalable solutions.',
      icon: Code,
      color: 'from-rose-500 to-pink-500',
      power: 99,
      agents: 15,
      mode: 'Collective Mode',
      specializations: [
        { name: 'Full-Stack Development', progress: 99 },
        { name: 'System Architecture', progress: 97 },
        { name: 'DevOps & Automation', progress: 95 }
      ],
      capabilities: ['Full-Stack Dev', 'System Architecture', 'DevOps & Automation', '+2 more']
    },
    {
      id: 'data',
      name: 'Data & Automation',
      description: 'Data scientists and automation specialists optimizing processes with AI and ML.',
      icon: Database,
      color: 'from-violet-500 to-purple-500',
      power: 98,
      agents: 11,
      mode: 'Collective Mode',
      specializations: [
        { name: 'Data Processing', progress: 98 },
        { name: 'ML & AI', progress: 96 },
        { name: 'Process Automation', progress: 94 }
      ],
      capabilities: ['Data Processing', 'ML & AI', 'Process Automation', '+1 more']
    }
  ]

  const renderCollectivesTab = () => (
    <div className="space-y-6">
      {/* Modern Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl shadow-lg">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-gray-600 text-sm font-medium">Active Agents</p>
              <p className="text-3xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">56</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-gradient-to-r from-emerald-500 to-green-500 rounded-xl shadow-lg">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-gray-600 text-sm font-medium">Collective Power</p>
              <p className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent">95%</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl shadow-lg">
              <Target className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-gray-600 text-sm font-medium">Specialized Groups</p>
              <p className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">5</p>
            </div>
          </div>
        </div>
      </div>

      {/* Collectives Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {collectives.map((collective) => {
          const IconComponent = collective.icon
          return (
            <div
              key={collective.id}
              className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl hover:scale-105 transition-all duration-300"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className={`p-3 bg-gradient-to-r ${collective.color} rounded-xl shadow-lg`}>
                    <IconComponent className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-gray-900 font-bold text-lg">{collective.name}</h3>
                    <p className="text-gray-600 text-sm font-medium">{collective.agents} Active Agents</p>
                  </div>
                </div>
                <div className="px-3 py-1 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-full text-sm font-bold shadow-sm">
                  POWER: {collective.power}%
                </div>
              </div>

              {/* Status */}
              <div className="mb-4">
                <span className="inline-block px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full font-medium">
                  {collective.mode}
                </span>
              </div>

              {/* Description */}
              <p className="text-gray-700 text-sm mb-4 leading-relaxed">
                {collective.description}
              </p>

              {/* Core Specializations */}
              <div className="mb-4">
                <h4 className="text-gray-600 text-xs font-bold mb-3 uppercase tracking-wide">Core Specializations</h4>
                <div className="space-y-3">
                  {collective.specializations.map((spec, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-gray-700 text-sm font-medium">{spec.name}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className={`h-full bg-gradient-to-r ${collective.color} rounded-full`}
                            style={{ width: `${spec.progress}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-gray-600 w-8 text-right">{spec.progress}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Collective Capabilities */}
              <div className="mb-6">
                <h4 className="text-gray-600 text-xs font-bold mb-3 uppercase tracking-wide">Collective Capabilities</h4>
                <div className="flex flex-wrap gap-2">
                  {collective.capabilities.map((capability, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full font-medium"
                    >
                      {capability}
                    </span>
                  ))}
                </div>
              </div>

              {/* Deploy Button */}
              <button
                onClick={() => {
                  setSelectedCollective(collective.name)
                  setShowDeployModal(true)
                }}
                className={`w-full py-3 bg-gradient-to-r ${collective.color} hover:shadow-lg text-white font-bold rounded-xl transition-all duration-200 flex items-center justify-center space-x-2 shadow-md hover:shadow-xl`}
              >
                <Play className="w-4 h-4" />
                <span>Deploy {collective.name}</span>
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )

  // Deployment Modal Component
  const DeployModal = () => {
    if (!showDeployModal) return null

    return (
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-gray-900 border border-gray-700 rounded-lg p-8 w-full max-w-md mx-4">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-cyan-500/20 rounded-lg">
                <Rocket className="w-6 h-6 text-cyan-400" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Deploy {selectedCollective}</h3>
                <p className="text-gray-400 text-sm">Configure initial mission parameters for this collective.</p>
              </div>
            </div>
            <button 
              onClick={() => setShowDeployModal(false)}
              className="text-gray-400 hover:text-gray-300 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Compute Allocation */}
          <div className="mb-6">
            <label className="text-gray-300 font-medium mb-2 block">Compute Allocation</label>
            <div className="flex space-x-1 bg-gray-800 rounded-lg p-1 mb-2">
              {['Standard Performance', 'High Performance', 'Maximum Performance'].map((level) => (
                <button
                  key={level}
                  onClick={() => setComputeAllocation(level)}
                  className={`flex-1 py-2 px-3 text-sm font-medium rounded-md transition-colors ${
                    computeAllocation === level
                      ? 'bg-cyan-500 text-white'
                      : 'text-gray-400 hover:text-gray-300'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
            <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full" style={{ width: '85%' }} />
            </div>
            <p className="text-gray-500 text-xs mt-1">Allocates 85% of available GPU clusters.</p>
          </div>

          {/* Privacy Level */}
          <div className="mb-6">
            <label className="text-gray-300 font-medium mb-3 block">Privacy Level</label>
            <div className="flex space-x-1 bg-gray-800 rounded-lg p-1">
              {['Standard', 'Encrypted', 'Air-Gapped'].map((level) => (
                <button
                  key={level}
                  onClick={() => setPrivacyLevel(level)}
                  className={`flex-1 py-2 px-3 text-sm font-medium rounded-md transition-colors ${
                    privacyLevel === level
                      ? 'bg-cyan-500 text-white'
                      : 'text-gray-400 hover:text-gray-300'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          {/* Mission Focus */}
          <div className="mb-6">
            <label className="text-gray-300 font-medium mb-2 block">Mission Focus</label>
            <textarea
              value={missionFocus}
              onChange={(e) => setMissionFocus(e.target.value)}
              placeholder="e.g. Q4 Market Analysis..."
              className="w-full h-20 bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-500 focus:border-cyan-500 focus:outline-none resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <button
              onClick={() => setShowDeployModal(false)}
              className="flex-1 py-3 px-4 text-gray-400 hover:text-gray-300 font-medium rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                // Handle deployment
                console.log('Deploying:', {
                  collective: selectedCollective,
                  compute: computeAllocation,
                  privacy: privacyLevel,
                  mission: missionFocus
                })
                setShowDeployModal(false)
                setMissionFocus('')
              }}
              className="flex-1 py-3 px-4 bg-cyan-500 hover:bg-cyan-600 text-white font-medium rounded-lg transition-colors flex items-center justify-center space-x-2"
            >
              <Zap className="w-4 h-4" />
              <span>Confirm Launch</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  const renderCommandTab = () => (
    <div className="space-y-6">
      {/* Agent Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {agents.map((agent, index) => {
          const IconComponent = agent.icon
          return (
            <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              {/* Agent Header */}
              <div className={`bg-gradient-to-r ${agent.color} p-4 text-white relative`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <IconComponent className="w-5 h-5" />
                    <h3 className="font-bold text-sm">{agent.name}</h3>
                  </div>
                  <div className="flex space-x-1">
                    <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full">ACTIVE</span>
                    <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">PER TASK</span>
                  </div>
                </div>
                <div className="text-xs opacity-90">{agent.role}</div>
              </div>

              {/* Agent Content */}
              <div className="p-4">
                {/* Performance Metrics */}
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs text-gray-600">Efficiency:</span>
                    <span className="font-bold text-green-600">{agent.efficiency}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full transition-all duration-300" 
                      style={{ width: agent.efficiency }}
                    ></div>
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-xs text-gray-600">Response:</span>
                    <span className="text-xs font-medium text-gray-700">{agent.response_time}</span>
                  </div>
                </div>

                {/* Core Specializations */}
                <div className="mb-4">
                  <div className="text-xs text-gray-600 mb-2">Core Specializations:</div>
                  <div className="flex flex-wrap gap-1">
                    {agent.specializations.slice(0, 2).map((spec, idx) => (
                      <span key={idx} className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">
                        {spec}
                      </span>
                    ))}
                    {agent.specializations.length > 2 && (
                      <span className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">
                        +{agent.specializations.length - 2}
                      </span>
                    )}
                  </div>
                </div>

                {/* Deploy Button */}
                <button 
                  onClick={() => handleDeployAgent(agent.name)}
                  className={`w-full py-2 px-4 rounded-lg font-semibold text-white transition-all duration-200 bg-gradient-to-r ${agent.color} hover:shadow-lg`}
                >
                  Deploy Agent
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* System Status */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm font-medium">Super Agent Group Status: OPTIMAL</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm">All Systems Operational</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm">Neural Network: Online</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm">Orchestration: Active</span>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            Credits: 97/100
          </div>
        </div>
      </div>

      {/* Super Agent Group Orchestration & Task History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Super Agent Group Orchestration */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Super Agent Group Orchestration</h3>
          
          {/* Mission Briefing */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Mission Briefing:</label>
            <textarea
              value={missionBriefing}
              onChange={(e) => setMissionBriefing(e.target.value)}
              placeholder="Describe your task or mission for the AI collective..."
              className="w-full h-24 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
          </div>

          {/* Settings */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Priority Level:</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option>High Priority</option>
                <option>Medium Priority</option>
                <option>Low Priority</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Agent Selection:</label>
              <select
                value={agentSelection}
                onChange={(e) => setAgentSelection(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option>Auto-Collective</option>
                <option>Manual Selection</option>
              </select>
            </div>
          </div>

          {/* Actions */}
          <div className="flex space-x-3">
            <button className="flex-1 py-2 px-4 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
              Preview Collective Routing
            </button>
            <button 
              onClick={handleDeployToNeuralCollective}
              className="flex-1 py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold"
            >
              Deploy to Neural Collective (1 credit)
            </button>
          </div>
        </div>

        {/* Task History */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900">Task History</h3>
            <button 
              onClick={handleRefreshTasks}
              className="flex items-center space-x-1 text-blue-600 hover:text-blue-700"
              disabled={loading}
            >
              <RotateCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span className="text-sm">Refresh</span>
            </button>
          </div>
          
          <div className="text-xs text-gray-600 mb-4">
            Showing {recentTasks.length} tasks • {user?.email || 'ara-m5admin@gmail.com'}
          </div>

          <div className="space-y-3">
            {recentTasks.map((task) => (
              <div key={task.id} className="border border-gray-200 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm font-medium text-gray-900">{task.status}</span>
                  </div>
                  <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                    {task.selected_agent}
                  </span>
                </div>
                <p className="text-sm text-gray-700 mb-2">{task.task_content}</p>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{timeAgo(task.created_at)}</span>
                  <span>{task.id.slice(-8)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )

  const renderVoiceTab = () => (
    <div className="space-y-6">
      {/* Modern Floating Mic Control */}
      {voiceReady && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-4 flex items-center space-x-3 backdrop-blur-lg">
            <div className="flex items-center space-x-2">
              <div className={`p-2 rounded-xl ${isRecording ? 'bg-red-100' : 'bg-gray-100'}`}>
                <Mic className={`w-5 h-5 ${isRecording ? 'text-red-500 animate-pulse' : 'text-gray-600'}`} />
              </div>
              {isRecording && (
                <div className="flex space-x-1">
                  {[1, 2, 3, 4, 5].map((bar) => (
                    <div
                      key={bar}
                      className={`w-1 bg-purple-500 rounded-full animate-pulse ${
                        audioVisualizer ? 'h-4' : 'h-1'
                      }`}
                      style={{ animationDelay: `${bar * 0.1}s` }}
                    />
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={handleVoiceToggle}
              className={`text-sm font-bold px-4 py-2 rounded-xl transition-all ${
                isRecording 
                  ? 'bg-red-500 text-white shadow-lg shadow-red-500/25' 
                  : 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/25'
              }`}
            >
              {isRecording ? 'LIVE' : 'Ready'}
            </button>
          </div>
        </div>
      )}

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Modern Voice & Text Input */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Voice & Text Input</h3>
          
          <div className="space-y-4">
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${voiceReady ? 'bg-emerald-500 shadow-lg shadow-emerald-500/50' : 'bg-gray-400'}`}></div>
                <span className={voiceReady ? 'text-emerald-700 font-medium' : 'text-gray-400'}>Voice Ready</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${micAccess ? 'bg-blue-500 shadow-lg shadow-blue-500/50' : 'bg-gray-400'}`}></div>
                <span className={micAccess ? 'text-blue-700 font-medium' : 'text-gray-400'}>Mic Access</span>
              </div>
            </div>
            
            <textarea
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Type your task or use voice input to speak to the AI..."
              className="w-full h-32 p-4 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 resize-none transition-all"
            />
            
            <div className="flex space-x-3">
              <button 
                onClick={handleVoiceToggle}
                className={`flex items-center space-x-2 px-4 py-3 rounded-xl transition-all font-medium ${
                  isRecording 
                    ? 'bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/25' 
                    : 'bg-purple-500 text-white hover:bg-purple-600 shadow-lg shadow-purple-500/25'
                }`}
              >
                <Mic className="w-4 h-4" />
                <span>{isRecording ? 'Stop Recording' : 'Voice'}</span>
              </button>
              
              <button 
                onClick={() => setTranscript('')}
                className="flex items-center space-x-2 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 font-medium transition-all"
              >
                <X className="w-4 h-4" />
                <span>Clear</span>
              </button>
              
              <button 
                onClick={handleVoiceSubmit}
                className="flex items-center space-x-2 px-4 py-3 bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 shadow-lg shadow-indigo-500/25 font-medium transition-all"
              >
                <Send className="w-4 h-4" />
                <span>Submit</span>
              </button>
            </div>
          </div>
        </div>

        {/* Modern AI Voice Response Center */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
          <h3 className="text-lg font-bold text-gray-900 mb-4">AI Voice Response Center</h3>
          
          <div className="space-y-4">
            <div className="flex items-center space-x-4 text-sm">
              <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-medium">Text-to-Speech Engine</span>
              <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full font-medium">{aiResponses.length} Responses</span>
            </div>
            
            <div className="space-y-3">
              <button 
                onClick={() => speakText(latestResponse)}
                className="w-full flex items-center justify-center space-x-2 py-3 bg-purple-500 text-white rounded-xl hover:bg-purple-600 shadow-lg shadow-purple-500/25 font-medium transition-all"
              >
                <Play className="w-4 h-4" />
                <span>Speak Latest Response</span>
              </button>
              
              <button 
                onClick={testVoice}
                className="w-full flex items-center justify-center space-x-2 py-3 border-2 border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 hover:border-gray-300 font-medium transition-all"
              >
                <SettingsIcon className="w-4 h-4" />
                <span>Test Voice</span>
              </button>
            </div>
            
            {/* Modern Voice Settings */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-gray-800">Voice Settings</h4>
              <div>
                <label className="block text-xs text-gray-600 mb-2 font-medium">Voice</label>
                <select
                  value={voiceSettings.voice}
                  onChange={(e) => setVoiceSettings(prev => ({ ...prev, voice: e.target.value }))}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 text-sm focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                >
                  <option value="Microsoft David">Microsoft David</option>
                  <option value="Microsoft Zira">Microsoft Zira</option>
                  <option value="Google US English">Google US English</option>
                </select>
              </div>
              
              <div>
                <label className="block text-xs text-gray-400 mb-1">Speech Rate: {voiceSettings.rate}x</label>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={voiceSettings.rate}
                  onChange={(e) => setVoiceSettings(prev => ({ ...prev, rate: parseFloat(e.target.value) }))}
                  className="w-full"
                />
              </div>
              
              <div>
                <label className="block text-xs text-gray-400 mb-1">Volume: {voiceSettings.volume}%</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={voiceSettings.volume}
                  onChange={(e) => setVoiceSettings(prev => ({ ...prev, volume: parseInt(e.target.value) }))}
                  className="w-full"
                />
              </div>
            </div>
            
            {/* AI Response History */}
            <div>
              <h4 className="text-sm font-medium text-gray-300 mb-2">AI Response History</h4>
              <div className="max-h-40 overflow-y-auto space-y-2">
                {responseHistory.length > 0 ? (
                  responseHistory.map((response) => (
                    <div key={response.id} className="p-2 bg-gray-800/30 rounded text-xs">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-purple-400 font-medium">{response.provider}</span>
                        <span className="text-gray-400">{response.timestamp}</span>
                      </div>
                      <p className="text-gray-300">{response.message}</p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4 text-gray-500">
                    <Volume2 className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-xs">No AI responses yet. Submit a task to get started!</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Voice Command Center */}
      <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 backdrop-blur-sm rounded-lg p-6 border border-cyan-500/20">
        <div className="text-center">
          <h3 className="text-lg font-bold text-white mb-4">Voice Command Center</h3>
          
          <div className="flex items-center justify-center space-x-6 text-sm mb-4">
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${voiceReady ? 'bg-green-500' : 'bg-gray-400'}`}></div>
              <span className={voiceReady ? 'text-green-400' : 'text-gray-400'}>Ready</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${micAccess ? 'bg-blue-500' : 'bg-gray-400'}`}></div>
              <span className={micAccess ? 'text-blue-400' : 'text-gray-400'}>Mic Access</span>
            </div>
          </div>
          
          <div className="text-sm text-gray-400 mb-6">
            Real-time speech-to-text with browser Web Speech API
          </div>
          
          <button 
            onClick={handleVoiceToggle}
            className={`px-8 py-4 rounded-lg font-semibold text-white transition-all ${
              isRecording 
                ? 'bg-red-500 hover:bg-red-600 animate-pulse' 
                : 'bg-cyan-500 hover:bg-cyan-600'
            }`}
          >
            {isRecording ? 'Stop Voice Input' : 'Start Voice Input'}
          </button>
          
          {/* Audio Visualizer */}
          {isRecording && (
            <div className="mt-6 flex items-center justify-center space-x-1">
              {[...Array(12)].map((_, i) => (
                <div
                  key={i}
                  className="w-2 bg-gradient-to-t from-cyan-500 to-blue-500 rounded-full animate-pulse"
                  style={{
                    height: `${Math.random() * 20 + 10}px`,
                    animationDelay: `${i * 0.1}s`
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Task History */}
      <div className="bg-white/5 backdrop-blur-sm rounded-lg p-6 border border-white/10">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white">Task History</h3>
          <button 
            onClick={handleRefreshTasks}
            className="flex items-center space-x-1 text-blue-400 hover:text-blue-300"
            disabled={loading}
          >
            <RotateCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span className="text-sm">Refresh</span>
          </button>
        </div>
        
        <div className="text-xs text-gray-400 mb-4">
          Showing {recentTasks.length} tasks • {user?.email || 'ara-m5admin@gmail.com'}
        </div>

        <div className="space-y-3">
          {recentTasks.map((task) => (
            <div key={task.id} className="border border-gray-600/50 rounded-lg p-3 bg-gray-800/30">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-sm font-medium text-white">{task.status}</span>
                </div>
                <span className="bg-blue-500/20 text-blue-400 text-xs px-2 py-1 rounded">
                  {task.selected_agent}
                </span>
              </div>
              <p className="text-sm text-gray-300 mb-2">{task.task_content}</p>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>{timeAgo(task.created_at)}</span>
                <span>{task.id.slice(-8)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  const renderMasteryTab = () => (
    <div className="space-y-6">
      {/* Mastery Progress Overview */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">Mastery Progress</h2>
            <div className="flex space-x-6 text-sm">
              <div>
                <span className="opacity-90">Total XP: </span>
                <span className="font-bold">2,450</span>
              </div>
              <div>
                <span className="opacity-90">Level: </span>
                <span className="font-bold">7</span>
              </div>
              <div>
                <span className="opacity-90">Achievements: </span>
                <span className="font-bold">{unlockedAchievements.length}/12</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm opacity-90">Next Level</div>
            <div className="text-lg font-bold">550 XP to go</div>
            <div className="w-32 h-2 bg-white/20 rounded-full mt-2">
              <div className="w-3/4 h-full bg-white rounded-full"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Mastery Sub-Tabs */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
        <div className="flex border-b border-gray-100">
          {['Tutorial', 'Achievements', 'Skills'].map((tab) => (
            <button
              key={tab}
              onClick={() => setMasteryTab(tab)}
              className={`px-6 py-4 text-sm font-bold transition-all ${
                masteryTab === tab
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        
        <div className="p-6">
          {masteryTab === 'Tutorial' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {tutorials.map((tutorial) => (
                <div
                  key={tutorial.id}
                  className={`border rounded-xl p-6 transition-all ${
                    tutorial.completed 
                      ? 'border-emerald-200 bg-emerald-50' 
                      : 'border-gray-200 hover:border-indigo-300 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${
                        tutorial.completed ? 'bg-emerald-100' : 'bg-gray-100'
                      }`}>
                        {tutorial.completed ? (
                          <CheckCircle className="w-5 h-5 text-emerald-600" />
                        ) : (
                          <Play className="w-5 h-5 text-gray-600" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">{tutorial.title}</h3>
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <span>{tutorial.duration}</span>
                          <span>•</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            tutorial.difficulty === 'Beginner' ? 'bg-emerald-100 text-emerald-700' :
                            tutorial.difficulty === 'Intermediate' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {tutorial.difficulty}
                          </span>
                        </div>
                      </div>
                    </div>
                    {tutorial.completed && (
                      <div className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium">
                        Completed
                      </div>
                    )}
                  </div>
                  
                  <p className="text-gray-700 mb-4">{tutorial.description}</p>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 text-sm">
                      <div className="flex items-center space-x-1">
                        <span className="text-indigo-600">+{tutorial.rewards.xp} XP</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <span className="text-purple-600">{tutorial.rewards.badge} badge</span>
                      </div>
                    </div>
                    <button 
                      className={`px-4 py-2 rounded-lg font-medium transition-all ${
                        tutorial.completed
                          ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                          : 'bg-indigo-500 text-white hover:bg-indigo-600 shadow-lg shadow-indigo-500/25'
                      }`}
                      disabled={tutorial.completed}
                    >
                      {tutorial.completed ? 'Completed' : 'Start Tutorial'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {masteryTab === 'Achievements' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {achievements.map((achievement) => (
                <div
                  key={achievement.id}
                  className={`border rounded-xl p-6 transition-all ${
                    achievement.unlocked
                      ? 'border-indigo-200 bg-gradient-to-br from-indigo-50 to-purple-50'
                      : 'border-gray-200 bg-gray-50 opacity-75'
                  }`}
                >
                  <div className="text-center mb-4">
                    <div className={`text-4xl mb-2 ${!achievement.unlocked && 'grayscale'}`}>
                      {achievement.icon}
                    </div>
                    <h3 className="font-bold text-gray-900">{achievement.title}</h3>
                    <div className={`inline-block px-2 py-1 rounded-full text-xs font-medium mt-2 ${
                      achievement.rarity === 'Common' ? 'bg-gray-100 text-gray-700' :
                      achievement.rarity === 'Uncommon' ? 'bg-green-100 text-green-700' :
                      achievement.rarity === 'Rare' ? 'bg-blue-100 text-blue-700' :
                      achievement.rarity === 'Epic' ? 'bg-purple-100 text-purple-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {achievement.rarity}
                    </div>
                  </div>
                  
                  <p className="text-gray-700 text-sm mb-4 text-center">{achievement.description}</p>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Progress</span>
                      <span className="font-medium">{achievement.progress}/{achievement.maxProgress}</span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-full">
                      <div 
                        className={`h-full rounded-full transition-all ${
                          achievement.unlocked ? 'bg-gradient-to-r from-indigo-500 to-purple-500' : 'bg-gray-300'
                        }`}
                        style={{ width: `${(achievement.progress / achievement.maxProgress) * 100}%` }}
                      />
                    </div>
                  </div>
                  
                  {achievement.unlocked && (
                    <div className="mt-4 text-center">
                      <div className="inline-flex items-center px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium">
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Unlocked!
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
          
          {masteryTab === 'Skills' && (
            <div className="space-y-6">
              {skillTrees.map((skillTree) => (
                <div key={skillTree.id} className="border border-gray-200 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{skillTree.name}</h3>
                      <p className="text-gray-600 text-sm">{skillTree.description}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-indigo-600">Level {skillTree.level}</div>
                      <div className="text-sm text-gray-600">of {skillTree.maxLevel}</div>
                    </div>
                  </div>
                  
                  <div className="w-full h-3 bg-gray-200 rounded-full mb-6">
                    <div 
                      className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all"
                      style={{ width: `${(skillTree.level / skillTree.maxLevel) * 100}%` }}
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {skillTree.skills.map((skill, index) => (
                      <div
                        key={index}
                        className={`p-4 rounded-lg border transition-all ${
                          skill.unlocked
                            ? 'border-indigo-200 bg-indigo-50'
                            : 'border-gray-200 bg-gray-50 opacity-50'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <h4 className={`font-medium ${skill.unlocked ? 'text-gray-900' : 'text-gray-500'}`}>
                            {skill.name}
                          </h4>
                          <div className={`px-2 py-1 rounded text-sm font-medium ${
                            skill.unlocked 
                              ? 'bg-indigo-100 text-indigo-700' 
                              : 'bg-gray-200 text-gray-500'
                          }`}>
                            Lv.{skill.level}
                          </div>
                        </div>
                        <div className="w-full h-2 bg-gray-200 rounded-full">
                          <div 
                            className={`h-full rounded-full transition-all ${
                              skill.unlocked ? 'bg-indigo-500' : 'bg-gray-300'
                            }`}
                            style={{ width: `${(skill.level / 5) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )

  const renderHistoryTab = () => (
    <div className="space-y-6">
      {/* History Overview */}
      <div className="bg-gradient-to-r from-slate-600 to-gray-600 text-white rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">Activity History</h2>
            <div className="flex space-x-6 text-sm">
              <div>
                <span className="opacity-90">Total Tasks: </span>
                <span className="font-bold">{historyData.length}</span>
              </div>
              <div>
                <span className="opacity-90">Completed: </span>
                <span className="font-bold text-emerald-400">{historyData.filter(t => t.status === 'Completed').length}</span>
              </div>
              <div>
                <span className="opacity-90">Processing: </span>
                <span className="font-bold text-blue-400">{historyData.filter(t => t.status === 'Processing').length}</span>
              </div>
              <div>
                <span className="opacity-90">Failed: </span>
                <span className="font-bold text-red-400">{historyData.filter(t => t.status === 'Failed').length}</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm opacity-90">Total Cost</div>
            <div className="text-lg font-bold">${historyData.reduce((sum, task) => sum + task.cost, 0).toFixed(4)}</div>
          </div>
        </div>
      </div>

      {/* History Controls */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Search */}
          <div className="flex-1 min-w-64">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          {/* Filters */}
          <div className="flex items-center space-x-4">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="All">All Status</option>
              <option value="Completed">Completed</option>
              <option value="Processing">Processing</option>
              <option value="Failed">Failed</option>
            </select>

            <select
              value={filterAgent}
              onChange={(e) => setFilterAgent(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="All">All Agents</option>
              <option value="Genspark">Genspark</option>
              <option value="Minimax">Minimax</option>
            </select>

            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="1d">Last 24 hours</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="all">All time</option>
            </select>
          </div>

          {/* Export Button */}
          <button className="flex items-center space-x-2 px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-all">
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* History Sub-Tabs */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
        <div className="flex border-b border-gray-100">
          {['Timeline', 'List', 'Analytics'].map((tab) => (
            <button
              key={tab}
              onClick={() => setHistoryTab(tab)}
              className={`px-6 py-4 text-sm font-bold transition-all ${
                historyTab === tab
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        
        <div className="p-6">
          {historyTab === 'Timeline' && (
            <div className="space-y-6">
              {historyData.map((task, index) => (
                <div key={task.id} className="relative">
                  {index < historyData.length - 1 && (
                    <div className="absolute left-6 top-12 w-0.5 h-20 bg-gray-200"></div>
                  )}
                  <div className="flex items-start space-x-4">
                    <div className={`w-4 h-4 rounded-full border-2 ${
                      task.status === 'Completed' ? 'bg-emerald-500 border-emerald-500' :
                      task.status === 'Processing' ? 'bg-blue-500 border-blue-500' :
                      'bg-red-500 border-red-500'
                    }`}></div>
                    <div className="flex-1 bg-gray-50 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-3">
                          <h3 className="font-semibold text-gray-900">{task.task_content}</h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            task.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' :
                            task.status === 'Processing' ? 'bg-blue-100 text-blue-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {task.status}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            task.priority === 'High' ? 'bg-red-100 text-red-700' :
                            task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {task.priority}
                          </span>
                        </div>
                        <div className="text-sm text-gray-500">
                          {new Date(task.created_at).toLocaleString()}
                        </div>
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span>Agent: {task.selected_agent}</span>
                        <span>Duration: {task.duration}</span>
                        <span>Cost: ${task.cost.toFixed(4)}</span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {task.tags.map((tag, tagIndex) => (
                          <span key={tagIndex} className="px-2 py-1 bg-gray-200 text-gray-700 rounded text-xs">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {historyTab === 'List' && (
            <div className="space-y-4">
              {historyData
                .filter(task => 
                  (filterStatus === 'All' || task.status === filterStatus) &&
                  (filterAgent === 'All' || task.selected_agent === filterAgent) &&
                  (searchTerm === '' || task.task_content.toLowerCase().includes(searchTerm.toLowerCase()))
                )
                .map((task) => (
                <div key={task.id} className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <h3 className="font-semibold text-gray-900 truncate max-w-md">{task.task_content}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        task.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' :
                        task.status === 'Processing' ? 'bg-blue-100 text-blue-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {task.status}
                      </span>
                    </div>
                    <div className="text-sm text-gray-500">
                      {new Date(task.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Agent:</span>
                      <div className="font-medium text-gray-900">{task.selected_agent}</div>
                    </div>
                    <div>
                      <span className="text-gray-500">Duration:</span>
                      <div className="font-medium text-gray-900">{task.duration}</div>
                    </div>
                    <div>
                      <span className="text-gray-500">Cost:</span>
                      <div className="font-medium text-gray-900">${task.cost.toFixed(4)}</div>
                    </div>
                    <div>
                      <span className="text-gray-500">Priority:</span>
                      <div className={`font-medium ${
                        task.priority === 'High' ? 'text-red-700' :
                        task.priority === 'Medium' ? 'text-yellow-700' :
                        'text-gray-700'
                      }`}>
                        {task.priority}
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-3 flex flex-wrap gap-1">
                    {task.tags.map((tag, tagIndex) => (
                      <span key={tagIndex} className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {historyTab === 'Analytics' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Task Status Over Time */}
              <div className="border border-gray-200 rounded-xl p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Task Status Distribution</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Completed</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-32 h-2 bg-gray-200 rounded-full">
                        <div className="w-3/4 h-full bg-emerald-500 rounded-full"></div>
                      </div>
                      <span className="text-sm font-medium">{historyData.filter(t => t.status === 'Completed').length}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Processing</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-32 h-2 bg-gray-200 rounded-full">
                        <div className="w-1/5 h-full bg-blue-500 rounded-full"></div>
                      </div>
                      <span className="text-sm font-medium">{historyData.filter(t => t.status === 'Processing').length}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Failed</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-32 h-2 bg-gray-200 rounded-full">
                        <div className="w-1/5 h-full bg-red-500 rounded-full"></div>
                      </div>
                      <span className="text-sm font-medium">{historyData.filter(t => t.status === 'Failed').length}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Agent Performance */}
              <div className="border border-gray-200 rounded-xl p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Agent Performance</h3>
                <div className="space-y-3">
                  {['Genspark', 'Minimax'].map(agent => {
                    const agentTasks = historyData.filter(t => t.selected_agent === agent)
                    const completedTasks = agentTasks.filter(t => t.status === 'Completed').length
                    return (
                      <div key={agent} className="flex items-center justify-between">
                        <span className="text-gray-600">{agent}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-32 h-2 bg-gray-200 rounded-full">
                            <div 
                              className="h-full bg-indigo-500 rounded-full"
                              style={{ width: `${(completedTasks / historyData.length) * 100}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-medium">{completedTasks}/{agentTasks.length}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  const renderOtherTabs = () => {
    console.log(`renderOtherTabs called for activeTab: ${activeTab}`)
    if (activeTab === 'Analytics') {
      console.log('Rendering Analytics tab')
      return renderAnalyticsTab()
    }
    if (activeTab === 'Mastery') {
      console.log('Rendering Mastery tab')
      return renderMasteryTab()
    }
    if (activeTab === 'History') {
      console.log('Rendering History tab')
      return renderHistoryTab()
    }
    
    console.log(`Showing placeholder for tab: ${activeTab}`)
    return (
      <div className="bg-white/5 backdrop-blur-sm rounded-lg p-8 text-center border border-white/10">
        <h3 className="text-xl font-bold text-white mb-4">{activeTab} Dashboard</h3>
        <p className="text-gray-400 mb-4">
          This section is under development. The {activeTab.toLowerCase()} features will be available soon.
        </p>
        <div className="text-4xl mb-4">
          {activeTab === 'Tier' && <DollarSign className="w-16 h-16 mx-auto text-green-500" />}
          {activeTab === 'Debug' && <SettingsIcon className="w-16 h-16 mx-auto text-red-500" />}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Modern Header */}
      <header className="bg-white/80 backdrop-blur-xl shadow-lg border-b border-gray-200/50 sticky top-0 z-40">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center space-x-8">
            <button 
              onClick={handleLogoClick}
              className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 cursor-pointer"
            >
              AEROS Neural Collective
            </button>
            
            {/* Modern Navigation Tabs */}
            <nav className="hidden md:flex space-x-1">
              {['Command', 'Collectives', 'Voice', 'Tier', 'Analytics', 'Mastery', 'History', 'Debug'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => {
                    console.log(`Switching to tab: ${tab}`)
                    setActiveTab(tab)
                  }}
                  className={`px-4 py-2 text-sm font-semibold rounded-xl transition-all duration-300 ${
                    activeTab === tab
                      ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25 scale-105'
                      : 'text-gray-700 hover:text-gray-900 hover:bg-white/70 hover:shadow-md'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </nav>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="bg-emerald-50 px-3 py-1 rounded-full">
              <span className="text-sm text-emerald-700">
                Credits: <span className="font-bold text-emerald-800">97/100</span>
              </span>
            </div>
            <div className="text-sm text-gray-700 font-medium">{user?.email || 'ara-m5admin@gmail.com'}</div>
            <button className="text-sm text-indigo-600 hover:text-indigo-800 font-semibold px-3 py-1 rounded-lg hover:bg-indigo-50 transition-all">User Dashboard</button>
            <button className="text-sm text-indigo-600 hover:text-indigo-800 font-semibold px-3 py-1 rounded-lg hover:bg-indigo-50 transition-all">Admin Panel</button>
            <button className="text-sm text-red-600 hover:text-red-800 font-semibold px-3 py-1 rounded-lg hover:bg-red-50 transition-all">Terminate Session</button>
            <button 
              onClick={handleSignOut}
              className="flex items-center text-gray-600 hover:text-red-600 transition-colors px-3 py-1 rounded-lg hover:bg-gray-50"
            >
              <LogOut className="w-4 h-4 mr-1" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Modern Welcome Banner */}
      <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative px-6 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold mb-2 drop-shadow-lg">Super Agent Group Online</h2>
              <div className="flex space-x-8 text-sm font-medium">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse shadow-lg shadow-emerald-400/50"></div>
                  <span>5 Agent Collectives Active</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse shadow-lg shadow-blue-400/50"></div>
                  <span>98% Success Rate</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse shadow-lg shadow-yellow-400/50"></div>
                  <span>&lt;2s Response Time</span>
                </div>
              </div>
            </div>
            <div className="flex space-x-8 text-right text-sm">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="font-bold text-lg">8 Active Agents</div>
                <div className="opacity-90">8 Agent Brain Network Online</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="font-bold text-lg">95% Group Capacity</div>
                <div className="opacity-90">Optimal Performance</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="p-6">
        {/* Debug info */}
        <div className="mb-4 p-2 bg-yellow-100 text-yellow-800 text-sm rounded">
          Current active tab: {activeTab}
        </div>
        {activeTab === 'Command' && renderCommandTab()}
        {activeTab === 'Collectives' && renderCollectivesTab()}
        {activeTab === 'Voice' && renderVoiceTab()}
        {!['Command', 'Collectives', 'Voice'].includes(activeTab) && renderOtherTabs()}
      </main>

      {/* User Modal */}
      {showUserModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">
                {editingUser ? 'Edit User' : 'Add New User'}
              </h3>
              <button 
                onClick={() => {
                  setShowUserModal(false)
                  setEditingUser(null)
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <input
                type="email"
                placeholder="Email"
                value={editingUser ? editingUser.email : newUser.email}
                onChange={(e) => {
                  if (editingUser) {
                    setEditingUser({...editingUser, email: e.target.value})
                  } else {
                    setNewUser({...newUser, email: e.target.value})
                  }
                }}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                disabled={!!editingUser}
              />
              <input
                type="text"
                placeholder="Full Name"
                value={editingUser ? editingUser.full_name || '' : newUser.full_name}
                onChange={(e) => {
                  if (editingUser) {
                    setEditingUser({...editingUser, full_name: e.target.value})
                  } else {
                    setNewUser({...newUser, full_name: e.target.value})
                  }
                }}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
              <input
                type="number"
                placeholder="Total Credits"
                value={editingUser ? editingUser.total_credits || 0 : newUser.total_credits}
                onChange={(e) => {
                  if (editingUser) {
                    setEditingUser({...editingUser, total_credits: parseInt(e.target.value)})
                  } else {
                    setNewUser({...newUser, total_credits: parseInt(e.target.value)})
                  }
                }}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
            </div>
            
            <div className="flex justify-end space-x-3 mt-6">
              <button 
                onClick={() => {
                  setShowUserModal(false)
                  setEditingUser(null)
                }}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button 
                className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 flex items-center"
              >
                <Save className="w-4 h-4 mr-2" />
                {editingUser ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Deployment Modal */}
      <DeployModal />
    </div>
  )
}

export default AdminDashboard
