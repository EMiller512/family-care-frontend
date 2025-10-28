import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Label } from '@/components/ui/label'
import { formatDate } from '../lib/appleWatchDataService'
import { 
  Heart, 
  Activity, 
  AlertTriangle, 
  CheckCircle,
  AlertCircle,
  LogOut,
  Settings,
  TrendingUp,
  TrendingDown,
  Minus,
  Moon
} from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { getCombinedHealthData } from '../lib/appleWatchDataService'
import API_BASE_URL from '../config/api'

import AlertsPanel from './AlertsPanel'
import AlertSettings from './AlertSettings'
import CaregiverReminders from './CaregiverReminders'

const CaregiverDashboard = ({ user, onBack, onViewSwitch, simulationMode, onToggleSimulation }) => {
  const [healthData, setHealthData] = useState([])
  const [alerts, setAlerts] = useState([])
  const [overallStatus, setOverallStatus] = useState('good')
  const [lastUpdated, setLastUpdated] = useState(null)
  const [selectedMetric, setSelectedMetric] = useState('heart_rate')

  const fetchData = async () => {
    try {
      // Fetch health data
      const result = await getCombinedHealthData(simulationMode || false)
      if (result.success) {
        setHealthData(result.data)
      }
      
      // Fetch alerts from API
      const alertsResponse = await fetch(`${API_BASE_URL}/api/alerts?user_id=2`)
      const alertsData = await alertsResponse.json()
      
      // Map backend alert types to frontend format
      const mappedAlerts = (alertsData.alerts || []).map(alert => ({
        ...alert,
        severity: alert.type === 'alert' ? 'urgent' : alert.type,
        category: alert.metric
      }))
      
      setAlerts(mappedAlerts)
      
      // Update timestamp to most recent alert or current time
      if (mappedAlerts.length > 0) {
        const mostRecentAlert = mappedAlerts[0]
        setLastUpdated(mostRecentAlert.created_at || new Date().toISOString())
      } else {
        setLastUpdated(new Date().toISOString())
      }
      
      // Determine overall status based on alerts
      const urgentAlerts = mappedAlerts.filter(alert => alert.severity === 'urgent' || alert.type === 'alert')
      const warningAlerts = mappedAlerts.filter(alert => alert.severity === 'warning' || alert.type === 'warning')
      
      if (urgentAlerts.length > 0) {
        setOverallStatus('urgent')
      } else if (warningAlerts.length > 0) {
        setOverallStatus('warning')
      } else {
        setOverallStatus('good')
      }
    } catch (error) {
      console.error('Error fetching health data:', error)
    }
  }

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [simulationMode])

  const getStatusIcon = (status) => {
    switch (status) {
      case 'good':
        return <CheckCircle className="h-12 w-12 text-green-500 fill-green-100" />
      case 'warning':
        return <AlertCircle className="h-12 w-12 text-yellow-500 fill-yellow-100" />
      case 'urgent':
        return <AlertTriangle className="h-12 w-12 text-red-500 fill-red-100" />
      default:
        return <CheckCircle className="h-12 w-12 text-green-500 fill-green-100" />
    }
  }

  const getStatusMessage = (status) => {
    const urgentCount = alerts.filter(a => a.type === 'alert' || a.severity === 'urgent').length
    const warningCount = alerts.filter(a => a.type === 'warning' || a.severity === 'warning').length
    
    switch (status) {
      case 'good':
        return {
          title: 'All Clear',
          description: 'No health concerns detected. Everything is within normal ranges.'
        }
      case 'warning':
        return {
          title: 'Attention Needed',
          description: `${warningCount} ${warningCount === 1 ? 'item needs' : 'items need'} your attention. Please review the alerts tab.`
        }
      case 'urgent':
        return {
          title: 'Urgent Action Required',
          description: `${urgentCount} urgent ${urgentCount === 1 ? 'alert' : 'alerts'} detected. Immediate attention recommended.`
        }
      default:
        return {
          title: 'All Clear',
          description: 'No health concerns detected.'
        }
    }
  }

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-500" />
      case 'down':
        return <TrendingDown className="h-4 w-4 text-red-500" />
      default:
        return <Minus className="h-4 w-4 text-gray-500" />
    }
  }

  const latestData = healthData.length > 0 ? healthData[healthData.length - 1] : null
  const statusMessage = getStatusMessage(overallStatus)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Heart className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">Family Care Monitor</h1>
                <p className="text-sm text-gray-500">Caregiver Dashboard</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {onToggleSimulation && (
                <div className="flex items-center space-x-2">
                  <Label htmlFor="simulation-toggle" className="text-sm">Simulation Mode</Label>
                  <Button
                    id="simulation-toggle"
                    variant={simulationMode ? "default" : "outline"}
                    size="sm"
                    onClick={onToggleSimulation}
                  >
                    {simulationMode ? "ON" : "OFF"}
                  </Button>
                </div>
              )}
              {onViewSwitch && (
                <Button variant="outline" size="sm" onClick={onViewSwitch}>
                  Switch to Parent View
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={onBack}>
                <LogOut className="h-4 w-4 mr-2" />
                Back
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Overall Status Card */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                {getStatusIcon(overallStatus)}
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{statusMessage.title}</h2>
                  <p className="text-gray-600">{statusMessage.description}</p>
                  {lastUpdated && (
                    <p className="text-sm text-gray-500 mt-1">
                      Last updated: {new Date(lastUpdated).toLocaleString()}
                    </p>
                  )}
              </div>
            </div>
          </div>
          </CardContent>
        </Card>

        {/* Health Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Blood Pressure</CardTitle>
              <Heart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {latestData?.blood_pressure_systolic && latestData?.blood_pressure_diastolic
                  ? `${latestData.blood_pressure_systolic}/${latestData.blood_pressure_diastolic}`
                  : 'N/A'}
              </div>
              <p className="text-xs text-muted-foreground">mmHg</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Sleep Last Night</CardTitle>
              <Moon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {latestData?.sleepHours ? `${latestData.sleepHours}h` : 'N/A'}
              </div>
              <p className="text-xs text-muted-foreground">hours</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Heart Rate</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {latestData?.heart_rate ? Math.round(latestData.heart_rate) : 'N/A'}
              </div>
              <p className="text-xs text-muted-foreground">bpm</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Steps Today</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {latestData?.steps ? latestData.steps.toLocaleString() : 'N/A'}
              </div>
              <p className="text-xs text-muted-foreground">steps</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs for different views */}
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="trends">Trends</TabsTrigger>
            <TabsTrigger value="alerts">Alerts</TabsTrigger>
            <TabsTrigger value="reminders">Reminders</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            {/* Steps Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Daily Steps (Last 7 Days)</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={healthData.slice(-7)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="date" 
                      tickFormatter={(date) => {
                        const [year, month, day] = date.split('-').map(Number)
                        const d = new Date(year, month - 1, day)
                        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                      }}
                    />
                    <YAxis />
                    <Tooltip 
                      labelFormatter={(date) => {
                        const [year, month, day] = date.split('-').map(Number)
                        const d = new Date(year, month - 1, day)
                        return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
                      }}
                    />
                    <Bar dataKey="steps" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Heart Rate Trend */}
            <Card>
              <CardHeader>
                <CardTitle>Heart Rate Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={healthData.slice(-7)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="date"
                      tickFormatter={(date) => {
                        const [year, month, day] = date.split('-').map(Number)
                        const d = new Date(year, month - 1, day)
                        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                      }}
                    />
                    <YAxis />
                    <Tooltip 
                      labelFormatter={(date) => {
                        const [year, month, day] = date.split('-').map(Number)
                        const d = new Date(year, month - 1, day)
                        return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
                      }}
                    />
                    <Line type="monotone" dataKey="heart_rate" stroke="#ef4444" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="trends" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Health Trends</CardTitle>
                <CardDescription>
                  Track patterns over time to identify changes
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <Label>Select Metric:</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {[
                      { key: 'heart_rate', label: 'Heart Rate' },
                      { key: 'blood_pressure', label: 'Blood Pressure' },
                      { key: 'sleepHours', label: 'Sleep Hours' },
                      { key: 'steps', label: 'Daily Steps' }
                    ].map((metric) => (
                      <Button
                        key={metric.key}
                        variant={selectedMetric === metric.key ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setSelectedMetric(metric.key)}
                      >
                        {metric.label}
                      </Button>
                    ))}
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart key={selectedMetric} data={healthData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="date" 
                      tickFormatter={(date) => {
                        try {
                          const [year, month, day] = date.split('-').map(Number)
                          const d = new Date(year, month - 1, day)
                          return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                        } catch {
                          return date
                        }
                      }}
                    />
                    <YAxis domain={selectedMetric === 'blood_pressure' ? [50, 200] : ['auto', 'auto']} />
                    <Legend />
                    <Tooltip 
                      labelFormatter={(date) => {
                        try {
                          const [year, month, day] = date.split('-').map(Number)
                          const d = new Date(year, month - 1, day)
                          return d.toLocaleDateString('en-US', { 
                            weekday: 'long', 
                            month: 'long', 
                            day: 'numeric' 
                          })
                        } catch {
                          return date
                        }
                      }}
                      formatter={(value, name) => {
                        if (!value) return ['No data', name]
                        if (name === 'blood_pressure_systolic') return [`${value} mmHg`, 'Systolic']
                        if (name === 'blood_pressure_diastolic') return [`${value} mmHg`, 'Diastolic']
                        switch (selectedMetric) {
                          case 'heart_rate':
                            return [`${value} bpm`, 'Heart Rate']
                          case 'sleepHours':
                            return [`${value} hours`, 'Sleep Hours']
                          case 'steps':
                            return [`${value?.toLocaleString()} steps`, 'Daily Steps']
                          default:
                            return [value, name]
                        }
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="blood_pressure_systolic" 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      dot={{ r: 4 }}
                      connectNulls={true}
                      name="Systolic"
                      hide={selectedMetric !== 'blood_pressure'}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="blood_pressure_diastolic" 
                      stroke="#f97316" 
                      strokeWidth={2}
                      dot={{ r: 4 }}
                      connectNulls={true}
                      name="Diastolic"
                      hide={selectedMetric !== 'blood_pressure'}
                    />
                    <Line 
                      type="monotone" 
                      dataKey={selectedMetric} 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      dot={{ r: 4 }}
                      connectNulls={false}
                      hide={selectedMetric === 'blood_pressure'}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="alerts">
            <AlertsPanel alerts={alerts} onRefresh={fetchData} />
          </TabsContent>

          <TabsContent value="reminders">
            <CaregiverReminders user={user} />
          </TabsContent>

          <TabsContent value="settings">
            <AlertSettings user={user} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}

export default CaregiverDashboard

