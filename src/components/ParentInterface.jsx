import React, { useState, useEffect } from 'react'
import API_BASE_URL from '../config/api'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Heart, 
  Activity, 
  Moon, 
  LogOut,
  Smile,
  MessageCircle,
  CheckCircle,
  Calendar,
  Clock,
  AlertTriangle,
  AlertCircle
} from 'lucide-react'
import { getCombinedHealthData, getLatestHealthData, checkHealthAlerts } from '../lib/appleWatchDataService'
import ManualDataEntry from './ManualDataEntry'
import ParentReminders from './ParentReminders'
import DailyRemindersOverview from './DailyRemindersOverview'

const ParentInterface = ({ user, onBack, onViewSwitch, simulationMode }) => {
  const [healthData, setHealthData] = useState([])
  const [currentQuestion, setCurrentQuestion] = useState(null)
  const [questionResponse, setQuestionResponse] = useState('')
  const [overallStatus, setOverallStatus] = useState({ status: 'good', message: 'Everything looks normal' });

  const fetchHealthData = async () => {
    try {
      const result = await getCombinedHealthData(simulationMode);
      if (result.success) {
        setHealthData(result.data);
        
        // Update overall status based on latest data
        const latestData = result.data[result.data.length - 1];
        const alerts = checkHealthAlerts(latestData);
        
        if (alerts.some(alert => alert.severity === 'urgent')) {
          setOverallStatus({ status: 'urgent', message: 'Some patterns need attention' });
        } else if (alerts.some(alert => alert.severity === 'warning')) {
          setOverallStatus({ status: 'warning', message: 'Some patterns need attention' });
        } else {
          setOverallStatus({ status: 'good', message: 'Everything looks normal' });
        }
      }
    } catch (error) {
      console.error('Error fetching health data:', error);
      setHealthData([]);
      setOverallStatus({ status: 'good', message: 'Everything looks normal' });
    }
  };

  useEffect(() => {
    if (user) {
      fetchHealthData();
    }
  }, [user, simulationMode]);

  const questions = [
    "How are you feeling today?",
    "Did you sleep well last night?",
    "Have you taken your medications today?",
    "Are you experiencing any pain or discomfort?",
    "How is your energy level today?",
    "Have you been staying hydrated?",
    "Did you go for a walk today?"
  ]

  useEffect(() => {
    // Refresh data every 5 minutes
    const interval = setInterval(() => {
      fetchHealthData();
    }, 5 * 60 * 1000);

    // Show a question every few minutes (for demo, we'll show one on load)
    const questionInterval = setInterval(() => {
      if (!currentQuestion) {
        const randomQuestion = questions[Math.floor(Math.random() * questions.length)]
        setCurrentQuestion(randomQuestion)
      }
    }, 5 * 60 * 1000) // Every 5 minutes

    // Show first question after 30 seconds
    const initialQuestionTimeout = setTimeout(() => {
      if (!currentQuestion) {
        const randomQuestion = questions[Math.floor(Math.random() * questions.length)]
        setCurrentQuestion(randomQuestion)
      }
    }, 30000)

    return () => {
      clearInterval(interval)
      clearInterval(questionInterval)
      clearTimeout(initialQuestionTimeout)
    }
  }, [currentQuestion])

  const handleQuestionResponse = async (response) => {
    setQuestionResponse(response)
    
    try {
      // Save question response to backend
      const apiResponse = await fetch(`${API_BASE_URL}/api/questions/response`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: user.user_id,
          question: currentQuestion,
          response: response
        })
      })
      
      const result = await apiResponse.json()
      
      if (apiResponse.ok) {
        console.log('Question response saved:', result)
        if (result.alerts_created && result.alerts_created.length > 0) {
          console.log('Alerts created based on response:', result.alerts_created)
        }
      } else {
        console.error('Error saving question response:', result.error)
      }
    } catch (error) {
      console.error('Error saving question response:', error)
    }
    
    setCurrentQuestion(null)
    setQuestionResponse('')
  }

  const onDataSubmit = async (formData) => {
    try {
      const healthDataPayload = {
        user_id: parseInt(user.user_id),
        heart_rate: formData.heartRate ? parseInt(formData.heartRate) : null,
        blood_pressure_systolic: formData.systolicBP ? parseInt(formData.systolicBP) : null,
        blood_pressure_diastolic: formData.diastolicBP ? parseInt(formData.diastolicBP) : null,
        sleep_hours: formData.sleepHours ? parseFloat(formData.sleepHours) : null,
        steps: formData.steps ? parseInt(formData.steps) : null,
        activity_level: formData.activityLevel ? parseInt(formData.activityLevel) : null,
        weight: formData.weight ? parseFloat(formData.weight) : null,
        mood: formData.mood,
        notes: formData.notes || '',
        is_manual_entry: true,
        data_source: 'manual'
      };

      const response = await fetch(`${API_BASE_URL}/api/health/data`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(healthDataPayload),
      });

      if (response.ok) {
        // Refresh health data after successful submission
        await fetchHealthData();
        alert('Health data saved successfully!');
      } else {
        throw new Error('Failed to save health data');
      }
    } catch (error) {
      console.error('Error saving health data:', error);
      alert('Error saving health data. Please try again.');
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'good':
        return <CheckCircle className="h-6 w-6 text-green-500" />
      case 'warning':
        return <AlertTriangle className="h-6 w-6 text-yellow-500" />
      case 'urgent':
        return <AlertCircle className="h-6 w-6 text-red-500" />
      default:
        return <CheckCircle className="h-6 w-6 text-green-500" />
    }
  }

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good Morning!'
    if (hour < 17) return 'Good Afternoon!'
    return 'Good Evening!'
  }

  // Get latest data for display
  const latestData = healthData.length > 0 ? healthData[healthData.length - 1] : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Heart className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-xl font-semibold text-gray-900">My Health</h1>
                <p className="text-sm text-gray-500">Hello, {user.name}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" onClick={onViewSwitch}>
                Switch to Caregiver View
              </Button>
              <Button variant="outline" size="sm" onClick={onBack}>
                <LogOut className="h-4 w-4 mr-2" />
                Back
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Status Card */}
        <Card className="mb-8 bg-gradient-to-r from-blue-500 to-purple-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                {getStatusIcon(overallStatus.status)}
                <div>
                  <h2 className="text-2xl font-bold">{getGreeting()}</h2>
                  <p className="text-blue-100">{overallStatus.message}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-blue-100">
                  {new Date().toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
                <p className="text-xs text-blue-200">
                  {new Date().toLocaleTimeString('en-US', { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Question Card */}
        {currentQuestion && (
          <Card className="mb-8 border-l-4 border-l-blue-500">
            <CardContent className="pt-6">
              <div className="flex items-start space-x-4">
                <MessageCircle className="h-6 w-6 text-blue-500 mt-1" />
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900 mb-3">{currentQuestion}</h3>
                  <div className="flex space-x-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleQuestionResponse('Good')}
                    >
                      <Smile className="h-4 w-4 mr-1" />
                      Good
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleQuestionResponse('Okay')}
                    >
                      Okay
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleQuestionResponse('Not great')}
                    >
                      Not great
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="data-entry">Data Entry</TabsTrigger>
            <TabsTrigger value="reminders">Reminders</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            {/* Health Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Heart Rate</CardTitle>
                  <Heart className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-2xl font-bold">
                      {latestData?.heart_rate ? `${latestData.heart_rate} bpm` : 'No data'}
                    </div>
                    <Badge variant="secondary" className="text-xs">Apple Watch</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {latestData?.heart_rate ? 'Normal' : 'Apple Watch N/A'}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Blood Pressure</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-2xl font-bold">
                      {latestData?.blood_pressure_systolic && latestData?.blood_pressure_diastolic ? 
                        `${latestData.blood_pressure_systolic}/${latestData.blood_pressure_diastolic}` : 
                        'Not measured'
                      }
                    </div>
                    <Badge variant={simulationMode ? "default" : "outline"} className="text-xs">
                      {simulationMode ? 'Simulated' : 'Apple Watch N/A'}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {latestData?.systolicBP && latestData?.diastolicBP ? 'Normal range' : 'Not available'}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Sleep Last Night</CardTitle>
                  <Moon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-2xl font-bold">
                      {latestData?.sleepHours ? `${latestData.sleepHours}h` : 'Not tracked'}
                    </div>
                    <Badge variant={simulationMode ? "default" : "outline"} className="text-xs">
                      {simulationMode ? 'Simulated' : 'Apple Watch N/A'}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {latestData?.sleepHours ? 'Good rest' : 'Not available'}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Steps Today</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-2xl font-bold">
                      {latestData?.steps ? latestData.steps.toLocaleString() : 'No data'}
                    </div>
                    <Badge variant="secondary" className="text-xs">Apple Watch</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {latestData?.steps ? 'Active' : 'Apple Watch N/A'}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Daily Reminders */}
            <DailyRemindersOverview user={user} />
          </TabsContent>

          <TabsContent value="data-entry">
            <ManualDataEntry onDataSubmit={onDataSubmit} />
          </TabsContent>

          <TabsContent value="reminders">
            <ParentReminders user={user} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

export default ParentInterface
