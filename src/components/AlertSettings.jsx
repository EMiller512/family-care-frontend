import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { useToast } from '@/components/ui/use-toast'
import { API_BASE_URL } from '../config/api'


const AlertSettings = ({ user }) => {
  const { toast } = useToast()
  const [thresholds, setThresholds] = useState({
    heartRateMin: 60,
    heartRateMax: 100,
    bpSystolicMax: 120,
    bpDiastolicMax: 80,
    sleepHoursMin: 6,
    activityLevelMin: 20,
  })

  useEffect(() => {
    // Fetch current thresholds for the monitored parent
    const fetchThresholds = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/user_profile/${user.monitored_user_id}`)
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        const data = await response.json()
        if (data.alert_thresholds) {
          setThresholds(data.alert_thresholds)
        }
      } catch (error) {
        console.error("Error fetching alert thresholds:", error)
        toast({
          title: "Error",
          description: "Failed to fetch alert thresholds.",
          variant: "destructive",
        })
      }
    }

    if (user.monitored_user_id) {
      fetchThresholds()
    }
  }, [user.monitored_user_id])

  const handleChange = (e) => {
    const { name, value, type } = e.target
    setThresholds(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) : value
    }))
  }

  const handleSave = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/user_profile/${user.monitored_user_id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ alert_thresholds: thresholds }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      toast({
        title: "Success",
        description: "Alert thresholds updated successfully.",
      })
    } catch (error) {
      console.error("Error saving alert thresholds:", error)
      toast({
        title: "Error",
        description: "Failed to save alert thresholds.",
        variant: "destructive",
      })
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Alert Threshold Settings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-500">Customize the values that trigger alerts for the monitored parent.</p>

        {/* Heart Rate */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="heartRateMin">Heart Rate Min (bpm)</Label>
            <Input type="number" id="heartRateMin" name="heartRateMin" value={thresholds.heartRateMin} onChange={handleChange} />
          </div>
          <div>
            <Label htmlFor="heartRateMax">Heart Rate Max (bpm)</Label>
            <Input type="number" id="heartRateMax" name="heartRateMax" value={thresholds.heartRateMax} onChange={handleChange} />
          </div>
        </div>

        {/* Blood Pressure */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="bpSystolicMax">BP Systolic Max (mmHg)</Label>
            <Input type="number" id="bpSystolicMax" name="bpSystolicMax" value={thresholds.bpSystolicMax} onChange={handleChange} />
          </div>
          <div>
            <Label htmlFor="bpDiastolicMax">BP Diastolic Max (mmHg)</Label>
            <Input type="number" id="bpDiastolicMax" name="bpDiastolicMax" value={thresholds.bpDiastolicMax} onChange={handleChange} />
          </div>
        </div>

        {/* Sleep Hours */}
        <div>
          <Label htmlFor="sleepHoursMin">Minimum Sleep Hours</Label>
          <Input type="number" id="sleepHoursMin" name="sleepHoursMin" value={thresholds.sleepHoursMin} onChange={handleChange} />
        </div>

        {/* Activity Level */}
        <div>
          <Label htmlFor="activityLevelMin">Minimum Activity Level</Label>
          <Input type="number" id="activityLevelMin" name="activityLevelMin" value={thresholds.activityLevelMin} onChange={handleChange} />
        </div>

        <Button onClick={handleSave}>Save Thresholds</Button>
      </CardContent>
    </Card>
  )
}

export default AlertSettings


