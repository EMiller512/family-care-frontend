import { useState, useEffect } from 'react'
import API_BASE_URL from '../config/api'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Checkbox } from './ui/checkbox'
import { Badge } from './ui/badge'
import { Calendar, CheckCircle, Clock, AlertTriangle } from 'lucide-react'

const DailyRemindersOverview = ({ user }) => {
  const [reminders, setReminders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchReminders()
  }, [user])

  const fetchReminders = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/reminders?user_id=${user.user_id}&status=active`)
      if (response.ok) {
        const data = await response.json()
        // Show only the first 5 reminders in overview
        setReminders((data.reminders || []).slice(0, 5))
      }
    } catch (error) {
      console.error('Error fetching reminders:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCompleteReminder = async (reminderId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/reminders/${reminderId}/complete`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        // Remove the completed reminder from the list
        setReminders(reminders.filter(reminder => reminder.id !== reminderId))
      }
    } catch (error) {
      console.error('Error completing reminder:', error)
    }
  }

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'high':
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      case 'medium':
        return <Clock className="h-4 w-4 text-yellow-500" />
      case 'low':
        return <Clock className="h-4 w-4 text-blue-500" />
      default:
        return <Clock className="h-4 w-4 text-gray-500" />
    }
  }

  const getPriorityBgColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'bg-red-50 border-l-red-500'
      case 'medium':
        return 'bg-yellow-50 border-l-yellow-500'
      case 'low':
        return 'bg-blue-50 border-l-blue-500'
      default:
        return 'bg-gray-50 border-l-gray-500'
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="h-5 w-5" />
            <span>Daily Reminders</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-500">Loading reminders...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Calendar className="h-5 w-5" />
            <span>Daily Reminders</span>
          </div>
          {reminders.length > 0 && (
            <Badge variant="outline" className="text-xs">
              {reminders.length} active
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {reminders.length === 0 ? (
          <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg border-l-4 border-l-green-500">
            <CheckCircle className="h-5 w-5 text-green-500" />
            <span className="text-sm text-green-700 font-medium">All reminders completed! Great job!</span>
          </div>
        ) : (
          reminders.map((reminder) => (
            <div 
              key={reminder.id} 
              className={`flex items-center space-x-3 p-3 rounded-lg border-l-4 ${getPriorityBgColor(reminder.priority)} transition-all duration-200 hover:shadow-sm`}
            >
              <Checkbox
                id={`overview-reminder-${reminder.id}`}
                onCheckedChange={() => handleCompleteReminder(reminder.id)}
                className="flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  {getPriorityIcon(reminder.priority)}
                  <span className="text-sm font-medium text-gray-900 truncate">
                    {reminder.title}
                  </span>
                </div>
                {reminder.description && (
                  <p className="text-xs text-gray-600 mt-1 truncate">
                    {reminder.description}
                  </p>
                )}
              </div>
            </div>
          ))
        )}
        
        {reminders.length > 0 && (
          <div className="pt-2 border-t border-gray-200">
            <p className="text-xs text-gray-500 text-center">
              Check the box to mark as complete. View all reminders in the Reminders tab.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default DailyRemindersOverview
