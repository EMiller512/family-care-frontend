import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { CalendarIcon, Plus, Save } from 'lucide-react'
import { format } from 'date-fns'

const ManualDataEntry = ({ onDataSubmit }) => {
  const [formData, setFormData] = useState({
    date: new Date(),
    time: format(new Date(), 'HH:mm'),
    heartRate: '',
    systolicBP: '',
    diastolicBP: '',
    sleepHours: '',
    sleepQuality: '',
    steps: '',
    activityLevel: '',
    mood: '',
    notes: ''
  })

  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // Create timestamp from date and time
      const [hours, minutes] = formData.time.split(':')
      const timestamp = new Date(formData.date)
      timestamp.setHours(parseInt(hours), parseInt(minutes), 0, 0)

      // Prepare data in the same format as simulated data
      const newDataPoint = {
        timestamp: timestamp.toISOString(),
        time: timestamp.toISOString(),
        heartRate: formData.heartRate ? parseInt(formData.heartRate) : null,
        systolicBP: formData.systolicBP ? parseInt(formData.systolicBP) : null,
        diastolicBP: formData.diastolicBP ? parseInt(formData.diastolicBP) : null,
        sleepHours: formData.sleepHours ? parseFloat(formData.sleepHours) : null,
        sleepQuality: formData.sleepQuality ? parseInt(formData.sleepQuality) : null,
        steps: formData.steps ? parseInt(formData.steps) : null,
        activityLevel: formData.activityLevel ? parseInt(formData.activityLevel) : null,
        mood: formData.mood,
        notes: formData.notes
      }

      // Submit the data
      onDataSubmit(newDataPoint)

      // Reset form
      setFormData({
        date: new Date(),
        time: format(new Date(), 'HH:mm'),
        heartRate: '',
        systolicBP: '',
        diastolicBP: '',
        sleepHours: '',
        sleepQuality: '',
        steps: '',
        activityLevel: '',
        mood: '',
        notes: ''
      })

      // Show success message (could be improved with toast)
      alert('Data saved successfully!')

    } catch (error) {
      console.error('Error submitting data:', error)
      alert('Error saving data. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Plus className="h-5 w-5" />
            <span>Manual Data Entry</span>
          </CardTitle>
          <CardDescription>
            Enter health data manually. Fill in the fields you have information for.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Date and Time */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {format(formData.date, 'PPP')}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.date}
                      onSelect={(date) => handleInputChange('date', date)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label htmlFor="time">Time</Label>
                <Input
                  id="time"
                  type="time"
                  value={formData.time}
                  onChange={(e) => handleInputChange('time', e.target.value)}
                />
              </div>
            </div>

            {/* Vital Signs */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Vital Signs</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="heartRate">Heart Rate (bpm)</Label>
                  <Input
                    id="heartRate"
                    type="number"
                    min="40"
                    max="200"
                    placeholder="72"
                    value={formData.heartRate}
                    onChange={(e) => handleInputChange('heartRate', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="systolicBP">Systolic BP (mmHg)</Label>
                  <Input
                    id="systolicBP"
                    type="number"
                    min="80"
                    max="200"
                    placeholder="120"
                    value={formData.systolicBP}
                    onChange={(e) => handleInputChange('systolicBP', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="diastolicBP">Diastolic BP (mmHg)</Label>
                  <Input
                    id="diastolicBP"
                    type="number"
                    min="40"
                    max="120"
                    placeholder="80"
                    value={formData.diastolicBP}
                    onChange={(e) => handleInputChange('diastolicBP', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Sleep and Activity */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Sleep & Activity</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="sleepHours">Sleep Hours</Label>
                  <Input
                    id="sleepHours"
                    type="number"
                    min="0"
                    max="24"
                    step="0.5"
                    placeholder="7.5"
                    value={formData.sleepHours}
                    onChange={(e) => handleInputChange('sleepHours', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sleepQuality">Sleep Quality (1-10)</Label>
                  <Select value={formData.sleepQuality} onValueChange={(value) => handleInputChange('sleepQuality', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select quality" />
                    </SelectTrigger>
                    <SelectContent>
                      {[1,2,3,4,5,6,7,8,9,10].map(num => (
                        <SelectItem key={num} value={num.toString()}>{num}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="steps">Steps</Label>
                  <Input
                    id="steps"
                    type="number"
                    min="0"
                    placeholder="5000"
                    value={formData.steps}
                    onChange={(e) => handleInputChange('steps', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="activityLevel">Activity Level (1-100)</Label>
                  <Input
                    id="activityLevel"
                    type="number"
                    min="0"
                    max="100"
                    placeholder="50"
                    value={formData.activityLevel}
                    onChange={(e) => handleInputChange('activityLevel', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Mood and Notes */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Well-being</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="mood">Mood</Label>
                  <Select value={formData.mood} onValueChange={(value) => handleInputChange('mood', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="How are you feeling?" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="excellent">Excellent</SelectItem>
                      <SelectItem value="good">Good</SelectItem>
                      <SelectItem value="okay">Okay</SelectItem>
                      <SelectItem value="not-great">Not Great</SelectItem>
                      <SelectItem value="poor">Poor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    placeholder="Any additional notes or observations..."
                    value={formData.notes}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                    rows={3}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-4">
              <Button type="button" variant="outline" onClick={() => {
                setFormData({
                  date: new Date(),
                  time: format(new Date(), 'HH:mm'),
                  heartRate: '',
                  systolicBP: '',
                  diastolicBP: '',
                  sleepHours: '',
                  sleepQuality: '',
                  steps: '',
                  activityLevel: '',
                  mood: '',
                  notes: ''
                })
              }}>
                Clear Form
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                <Save className="h-4 w-4 mr-2" />
                {isSubmitting ? 'Saving...' : 'Save Data'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export default ManualDataEntry

