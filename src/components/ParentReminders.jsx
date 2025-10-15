import { useState, useEffect } from 'react'
import API_BASE_URL from '../config/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Checkbox } from './ui/checkbox'
import { Badge } from './ui/badge'
import { CheckCircle, Clock, AlertTriangle } from 'lucide-react'
import AddReminderDialog from './AddReminderDialog'

const ParentReminders = ({ user }) => {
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
        setReminders(data.reminders || [])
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

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-gray-600">Loading reminders...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">My Reminders</h2>
          <p className="text-gray-600">Keep track of important tasks and activities</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-5 w-5 text-green-500" />
            <span className="text-sm text-gray-600">{reminders.length} active reminders</span>
          </div>
          <AddReminderDialog user={user} onReminderAdded={fetchReminders} />
        </div>
      </div>

      {reminders.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <CheckCircle className="h-12 w-12 text-green-500 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">All caught up!</h3>
            <p className="text-gray-600 text-center">
              You don't have any active reminders right now. Great job staying on top of things!
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {reminders.map((reminder) => (
            <Card key={reminder.id} className="transition-all duration-200 hover:shadow-md">
              <CardContent className="p-4">
                <div className="flex items-start space-x-4">
                  <Checkbox
                    id={`reminder-${reminder.id}`}
                    className="mt-1"
                    onCheckedChange={() => handleCompleteReminder(reminder.id)}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-semibold text-gray-900 truncate">
                        {reminder.title}
                      </h3>
                      <div className="flex items-center space-x-2">
                        {getPriorityIcon(reminder.priority)}
                        <Badge className={`${getPriorityColor(reminder.priority)} text-xs`}>
                          {reminder.priority.toUpperCase()}
                        </Badge>
                      </div>
                    </div>
                    {reminder.description && (
                      <p className="text-gray-600 mb-3">{reminder.description}</p>
                    )}
                    <div className="text-xs text-gray-500">
                      Created: {new Date(reminder.created_at).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-100 p-2 rounded-full">
              <CheckCircle className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h4 className="font-semibold text-blue-900">How to use reminders</h4>
              <p className="text-sm text-blue-700">
                Check the box next to any reminder when you've completed it. Your family caregiver will be notified automatically.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default ParentReminders
