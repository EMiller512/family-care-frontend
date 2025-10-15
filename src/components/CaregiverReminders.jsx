import { useState, useEffect } from 'react'
import API_BASE_URL from '../config/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'
import { Badge } from './ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog'
import { Label } from './ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Plus, CheckCircle, Clock, AlertTriangle, Archive, Calendar, Repeat, Edit, Trash2 } from 'lucide-react'

// Preset daily reminder options
const DAILY_REMINDER_PRESETS = [
  'Take morning medication',
  'Take evening medication',
  'Check blood pressure',
  'Go for a walk',
  'Drink water',
  'Call family member',
  'Take vitamins',
  'Do light exercises'
]

const CaregiverReminders = ({ user }) => {
  const [activeReminders, setActiveReminders] = useState([])
  const [completedReminders, setCompletedReminders] = useState([])
  const [dailyReminders, setDailyReminders] = useState([])
  const [loading, setLoading] = useState(true)
  
  // Dialog states
  const [isDailyDialogOpen, setIsDailyDialogOpen] = useState(false)
  const [isFutureDialogOpen, setIsFutureDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [reminderToDelete, setReminderToDelete] = useState(null)
  
  // Form states
  const [newDailyReminder, setNewDailyReminder] = useState({
    title: '',
    usePreset: true,
    preset: '',
    customText: '',
    priority: 'medium'
  })
  
  const [newFutureReminder, setNewFutureReminder] = useState({
    title: '',
    description: '',
    date: '',
    priority: 'medium'
  })
  
  const [editingReminder, setEditingReminder] = useState(null)

  useEffect(() => {
    fetchReminders()
    // Poll for updates every 30 seconds to catch parent interactions
    const interval = setInterval(fetchReminders, 30000)
    return () => clearInterval(interval)
  }, [user])

  const fetchReminders = async () => {
    try {
      const [activeResponse, completedResponse, dailyResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/api/reminders?user_id=${user.monitored_user_id}&status=active&type=event`),
        fetch(`${API_BASE_URL}/api/reminders?user_id=${user.monitored_user_id}&status=completed`),
        fetch(`${API_BASE_URL}/api/reminders?user_id=${user.monitored_user_id}&type=daily`)
      ])

      if (activeResponse.ok) {
        const activeData = await activeResponse.json()
        setActiveReminders(activeData.reminders || [])
      }

      if (completedResponse.ok) {
        const completedData = await completedResponse.json()
        setCompletedReminders(completedData.reminders || [])
      }

      if (dailyResponse.ok) {
        const dailyData = await dailyResponse.json()
        setDailyReminders(dailyData.reminders || [])
      }
    } catch (error) {
      console.error('Error fetching reminders:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateDailyReminder = async () => {
    const title = newDailyReminder.usePreset 
      ? newDailyReminder.preset 
      : newDailyReminder.customText

    if (!title.trim()) return

    // Check for duplicates
    const isDuplicate = dailyReminders.some(
      reminder => reminder.title.toLowerCase() === title.toLowerCase()
    )

    if (isDuplicate) {
      alert('This daily reminder already exists. Please choose a different reminder.')
      return
    }

    // Check limit of 3 daily reminders
    if (dailyReminders.length >= 3) {
      alert('You can only have up to 3 daily reminders. Please delete one before adding a new one.')
      return
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/reminders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: user.monitored_user_id,
          title: title,
          priority: newDailyReminder.priority,
          reminder_type: 'daily',
          created_by: user.user_id
        }),
      })

      if (response.ok) {
        setNewDailyReminder({ 
          title: '', 
          usePreset: true, 
          preset: '', 
          customText: '', 
          priority: 'medium' 
        })
        setIsDailyDialogOpen(false)
        fetchReminders()
      }
    } catch (error) {
      console.error('Error creating daily reminder:', error)
    }
  }

  const handleCreateFutureReminder = async () => {
    if (!newFutureReminder.title.trim() || !newFutureReminder.date) {
      alert('Please provide both a title and a date for the future event.')
      return
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/reminders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: user.monitored_user_id,
          title: newFutureReminder.title,
          description: newFutureReminder.description,
          priority: newFutureReminder.priority,
          reminder_type: 'event',
          start_date: newFutureReminder.date,
          created_by: user.user_id
        }),
      })

      if (response.ok) {
        setNewFutureReminder({ 
          title: '', 
          description: '', 
          date: '', 
          priority: 'medium' 
        })
        setIsFutureDialogOpen(false)
        fetchReminders()
      }
    } catch (error) {
      console.error('Error creating future reminder:', error)
    }
  }

  const handleEditReminder = async () => {
    if (!editingReminder || !editingReminder.title.trim()) return

    try {
      const response = await fetch(`${API_BASE_URL}/api/reminders/${editingReminder.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: editingReminder.title,
          description: editingReminder.description,
          priority: editingReminder.priority
        }),
      })

      if (response.ok) {
        setEditingReminder(null)
        setIsEditDialogOpen(false)
        fetchReminders()
      }
    } catch (error) {
      console.error('Error updating reminder:', error)
    }
  }

  const openDeleteDialog = (reminder) => {
    setReminderToDelete(reminder)
    setIsDeleteDialogOpen(true)
  }

  const handleDeleteReminder = async () => {
    if (!reminderToDelete) return

    try {
      const response = await fetch(`${API_BASE_URL}/api/reminders/${reminderToDelete.id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setIsDeleteDialogOpen(false)
        setReminderToDelete(null)
        fetchReminders()
      }
    } catch (error) {
      console.error('Error deleting reminder:', error)
    }
  }

  const openEditDialog = (reminder) => {
    setEditingReminder({ ...reminder })
    setIsEditDialogOpen(true)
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

  const getTodayDate = () => {
    const today = new Date()
    return today.toISOString().split('T')[0]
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Reminders Management</h2>
          <p className="text-gray-600">Create and track reminders for your loved one</p>
        </div>
      </div>

      <Tabs defaultValue="daily" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="daily">Daily Reminders</TabsTrigger>
          <TabsTrigger value="future">Future Events</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
        </TabsList>

        {/* Daily Reminders Tab */}
        <TabsContent value="daily" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center space-x-2">
                    <Repeat className="h-5 w-5 text-blue-600" />
                    <span>Daily Reminders</span>
                    <Badge variant="secondary">{dailyReminders.length}/3</Badge>
                  </CardTitle>
                  <CardDescription>
                    Recurring reminders that reset each day (maximum 3)
                  </CardDescription>
                </div>
                <Dialog open={isDailyDialogOpen} onOpenChange={setIsDailyDialogOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      className="flex items-center space-x-2"
                      disabled={dailyReminders.length >= 3}
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Daily Reminder</span>
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                      <DialogTitle>Create Daily Reminder</DialogTitle>
                      <DialogDescription>
                        Add a reminder that will appear every day until completed. You can have up to 3 daily reminders.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <Label>Reminder Type</Label>
                        <div className="flex items-center space-x-4">
                          <label className="flex items-center space-x-2">
                            <input
                              type="radio"
                              checked={newDailyReminder.usePreset}
                              onChange={() => setNewDailyReminder({ ...newDailyReminder, usePreset: true })}
                              className="h-4 w-4"
                            />
                            <span>Choose from presets</span>
                          </label>
                          <label className="flex items-center space-x-2">
                            <input
                              type="radio"
                              checked={!newDailyReminder.usePreset}
                              onChange={() => setNewDailyReminder({ ...newDailyReminder, usePreset: false })}
                              className="h-4 w-4"
                            />
                            <span>Custom text</span>
                          </label>
                        </div>
                      </div>

                      {newDailyReminder.usePreset ? (
                        <div className="grid gap-2">
                          <Label htmlFor="preset">Select Preset</Label>
                          <Select 
                            value={newDailyReminder.preset} 
                            onValueChange={(value) => setNewDailyReminder({ ...newDailyReminder, preset: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Choose a preset reminder..." />
                            </SelectTrigger>
                            <SelectContent>
                              {DAILY_REMINDER_PRESETS.map((preset) => (
                                <SelectItem key={preset} value={preset}>
                                  {preset}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      ) : (
                        <div className="grid gap-2">
                          <Label htmlFor="customText">Custom Reminder Text</Label>
                          <Input
                            id="customText"
                            value={newDailyReminder.customText}
                            onChange={(e) => setNewDailyReminder({ ...newDailyReminder, customText: e.target.value })}
                            placeholder="e.g., Water the plants"
                          />
                        </div>
                      )}

                      <div className="grid gap-2">
                        <Label htmlFor="priority">Priority</Label>
                        <Select 
                          value={newDailyReminder.priority} 
                          onValueChange={(value) => setNewDailyReminder({ ...newDailyReminder, priority: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="low">Low Priority</SelectItem>
                            <SelectItem value="medium">Medium Priority</SelectItem>
                            <SelectItem value="high">High Priority</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button type="submit" onClick={handleCreateDailyReminder}>
                        Create Daily Reminder
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {dailyReminders.length === 0 ? (
                <div className="text-center py-8">
                  <Repeat className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No daily reminders</h3>
                  <p className="text-gray-600">Create daily reminders that will appear every day for your loved one.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {dailyReminders.map((reminder) => (
                    <div key={reminder.id} className="border rounded-lg p-4 bg-white">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <Repeat className="h-4 w-4 text-blue-600" />
                            <h3 className="font-semibold text-gray-900">{reminder.title}</h3>
                            <Badge className={`${getPriorityColor(reminder.priority)} text-xs`}>
                              {reminder.priority.toUpperCase()}
                            </Badge>
                            <Badge className="bg-blue-100 text-blue-800 border-blue-200 text-xs">
                              DAILY
                            </Badge>
                          </div>
                          {reminder.last_completed_date && (
                            <div className="text-xs text-green-600 mb-2">
                              Last completed: {new Date(reminder.last_completed_date).toLocaleDateString('en-US', {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric'
                              })}
                            </div>
                          )}
                          <div className="text-xs text-gray-500">
                            Created: {new Date(reminder.created_at).toLocaleDateString('en-US', {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditDialog(reminder)}
                            className="flex items-center space-x-1"
                          >
                            <Edit className="h-3 w-3" />
                            <span>Edit</span>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openDeleteDialog(reminder)}
                            className="flex items-center space-x-1 text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Delete</span>
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Future Events Tab */}
        <TabsContent value="future" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center space-x-2">
                    <Calendar className="h-5 w-5 text-purple-600" />
                    <span>Future Event Reminders</span>
                    <Badge variant="secondary">{activeReminders.length}</Badge>
                  </CardTitle>
                  <CardDescription>
                    One-time reminders for specific dates and events
                  </CardDescription>
                </div>
                <Dialog open={isFutureDialogOpen} onOpenChange={setIsFutureDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="flex items-center space-x-2">
                      <Plus className="h-4 w-4" />
                      <span>Add Future Event</span>
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                      <DialogTitle>Create Future Event Reminder</DialogTitle>
                      <DialogDescription>
                        Add a reminder for a specific date or event. It will appear on the selected date.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <Label htmlFor="eventTitle">Event Title</Label>
                        <Input
                          id="eventTitle"
                          value={newFutureReminder.title}
                          onChange={(e) => setNewFutureReminder({ ...newFutureReminder, title: e.target.value })}
                          placeholder="e.g., Doctor's appointment"
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="eventDate">Event Date</Label>
                        <Input
                          id="eventDate"
                          type="date"
                          min={getTodayDate()}
                          value={newFutureReminder.date}
                          onChange={(e) => setNewFutureReminder({ ...newFutureReminder, date: e.target.value })}
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="eventDescription">Description (optional)</Label>
                        <Textarea
                          id="eventDescription"
                          value={newFutureReminder.description}
                          onChange={(e) => setNewFutureReminder({ ...newFutureReminder, description: e.target.value })}
                          placeholder="Additional details about the event..."
                          rows={3}
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="eventPriority">Priority</Label>
                        <Select 
                          value={newFutureReminder.priority} 
                          onValueChange={(value) => setNewFutureReminder({ ...newFutureReminder, priority: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="low">Low Priority</SelectItem>
                            <SelectItem value="medium">Medium Priority</SelectItem>
                            <SelectItem value="high">High Priority</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button type="submit" onClick={handleCreateFutureReminder}>
                        Create Event Reminder
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {activeReminders.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No future events</h3>
                  <p className="text-gray-600">Create reminders for upcoming appointments, events, or important dates.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeReminders.map((reminder) => (
                    <div key={reminder.id} className="border rounded-lg p-4 bg-white">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <Calendar className="h-4 w-4 text-purple-600" />
                            <h3 className="font-semibold text-gray-900">{reminder.title}</h3>
                            <Badge className={`${getPriorityColor(reminder.priority)} text-xs`}>
                              {reminder.priority.toUpperCase()}
                            </Badge>
                          </div>
                          {reminder.description && (
                            <p className="text-gray-600 mb-2">{reminder.description}</p>
                          )}
                          <div className="text-xs text-gray-500 space-y-1">
                            {reminder.start_date && (
                              <div className="font-semibold text-purple-700">
                                Event Date: {new Date(reminder.start_date).toLocaleDateString('en-US', {
                                  weekday: 'long',
                                  month: 'long',
                                  day: 'numeric',
                                  year: 'numeric'
                                })}
                              </div>
                            )}
                            <div>
                              Created: {new Date(reminder.created_at).toLocaleDateString('en-US', {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric'
                              })}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditDialog(reminder)}
                            className="flex items-center space-x-1"
                          >
                            <Edit className="h-3 w-3" />
                            <span>Edit</span>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openDeleteDialog(reminder)}
                            className="flex items-center space-x-1 text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Delete</span>
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Completed Reminders Tab */}
        <TabsContent value="completed" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Archive className="h-5 w-5 text-green-600" />
                <span>Completed Reminders</span>
                <Badge variant="secondary">{completedReminders.length}</Badge>
              </CardTitle>
              <CardDescription>
                Recently completed reminders (last 14 days)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {completedReminders.length === 0 ? (
                <div className="text-center py-8">
                  <Archive className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No completed reminders</h3>
                  <p className="text-gray-600">Completed reminders will appear here for the last 14 days.</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {completedReminders.map((reminder) => (
                    <div key={reminder.id} className="border rounded-lg p-4 bg-green-50 border-green-200">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            <h3 className="font-semibold text-gray-900">{reminder.title}</h3>
                            <Badge className="bg-green-100 text-green-800 border-green-200 text-xs">
                              COMPLETED
                            </Badge>
                          </div>
                          {reminder.description && (
                            <p className="text-gray-600 mb-2">{reminder.description}</p>
                          )}
                          <div className="text-xs text-gray-500 space-y-1">
                            <div>Created: {new Date(reminder.created_at).toLocaleDateString('en-US', {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}</div>
                            <div className="font-semibold text-green-700">
                              Completed: {new Date(reminder.completed_at).toLocaleDateString('en-US', {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Reminder Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Reminder</DialogTitle>
            <DialogDescription>
              Update the reminder details
            </DialogDescription>
          </DialogHeader>
          {editingReminder && (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="editTitle">Title</Label>
                <Input
                  id="editTitle"
                  value={editingReminder.title}
                  onChange={(e) => setEditingReminder({ ...editingReminder, title: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="editDescription">Description</Label>
                <Textarea
                  id="editDescription"
                  value={editingReminder.description || ''}
                  onChange={(e) => setEditingReminder({ ...editingReminder, description: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="editPriority">Priority</Label>
                <Select 
                  value={editingReminder.priority} 
                  onValueChange={(value) => setEditingReminder({ ...editingReminder, priority: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low Priority</SelectItem>
                    <SelectItem value="medium">Medium Priority</SelectItem>
                    <SelectItem value="high">High Priority</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button type="submit" onClick={handleEditReminder}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Reminder</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this reminder? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {reminderToDelete && (
            <div className="py-4">
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                <div className="flex items-center space-x-2 mb-1">
                  {reminderToDelete.reminder_type === 'daily' ? (
                    <Repeat className="h-4 w-4 text-blue-600" />
                  ) : (
                    <Calendar className="h-4 w-4 text-purple-600" />
                  )}
                  <h4 className="font-semibold text-gray-900">{reminderToDelete.title}</h4>
                </div>
                {reminderToDelete.description && (
                  <p className="text-sm text-gray-600 mt-1">{reminderToDelete.description}</p>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setIsDeleteDialogOpen(false)
                setReminderToDelete(null)
              }}
            >
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDeleteReminder}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete Reminder
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default CaregiverReminders

