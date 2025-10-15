// Data service for generating simulated health data and analyzing patterns

export const generateSimulatedData = () => {
  const now = new Date()
  const data = []
  
  // Generate 7 days of data with realistic patterns
  for (let i = 6; i >= 0; i--) {
    const date = new Date(now.getTime() - (i * 24 * 60 * 60 * 1000))
    
    // Generate hourly data for the last 24 hours, daily summaries for older data
    if (i === 0) {
      // Today - hourly data
      for (let hour = 0; hour <= date.getHours(); hour++) {
        const timestamp = new Date(date.getFullYear(), date.getMonth(), date.getDate(), hour)
        data.push(generateDataPoint(timestamp, hour))
      }
    } else {
      // Previous days - daily summaries
      const timestamp = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12)
      data.push(generateDataPoint(timestamp, 12, true))
    }
  }
  
  return data
}

const generateDataPoint = (timestamp, hour, isDailySummary = false) => {
  // Simulate realistic health patterns
  const isNightTime = hour < 6 || hour > 22
  const isMorning = hour >= 6 && hour < 12
  const isEvening = hour >= 18 && hour <= 22
  
  // Base values with some random variation
  const baseHeartRate = 72 + (Math.random() - 0.5) * 20
  const heartRate = Math.max(60, Math.min(100, Math.round(baseHeartRate + (isNightTime ? -10 : 0))))
  
  const systolic = Math.round(120 + (Math.random() - 0.5) * 30)
  const diastolic = Math.round(80 + (Math.random() - 0.5) * 20)
  const bloodPressure = `${Math.max(90, Math.min(160, systolic))}/${Math.max(60, Math.min(100, diastolic))}`
  
  const sleepHours = isDailySummary ? Math.round((6.5 + Math.random() * 2) * 10) / 10 : null
  const sleepQuality = isDailySummary ? Math.round(6 + Math.random() * 4) : null
  
  // Activity patterns
  let activityLevel = 0
  let steps = 0
  
  if (!isNightTime) {
    activityLevel = Math.round(20 + Math.random() * 60)
    if (isDailySummary) {
      steps = Math.round(3000 + Math.random() * 7000)
    } else {
      steps = Math.round((3000 + Math.random() * 7000) / 16) // Hourly portion
    }
  }
  
  // Simulate some concerning patterns occasionally
  const shouldSimulateConcern = Math.random() < 0.1 // 10% chance
  let concerns = []
  
  if (shouldSimulateConcern) {
    if (Math.random() < 0.3) {
      concerns.push('irregular_heartrate')
    }
    if (Math.random() < 0.3) {
      concerns.push('low_activity')
      activityLevel = Math.round(activityLevel * 0.3)
      steps = Math.round(steps * 0.3)
    }
    if (Math.random() < 0.3 && isDailySummary) {
      concerns.push('poor_sleep')
    }
  }
  
  return {
    timestamp: timestamp.toISOString(),
    time: timestamp.toISOString(),
    heartRate,
    heartRateTrend: getRandomTrend(),
    bloodPressure,
    bloodPressureSystolic: parseInt(bloodPressure.split('/')[0]),
    bloodPressureTrend: getRandomTrend(),
    sleepHours,
    sleepQuality,
    sleepTrend: getRandomTrend(),
    steps: isDailySummary ? steps : Math.round(steps),
    activityLevel,
    activityTrend: getRandomTrend(),
    concerns,
    isNightTime,
    isDailySummary
  }
}

const getRandomTrend = () => {
  const rand = Math.random()
  if (rand < 0.3) return 'up'
  if (rand < 0.6) return 'down'
  return 'stable'
}

export const getAlerts = async (healthData, user_id) => {
  if (!healthData || healthData.length === 0) return []

  let userThresholds = defaultThresholds
  if (user_id) {
    try {
      const response = await fetch(`/api/user_profile/${user_id}`)
      if (response.ok) {
        const profile = await response.json()
        if (profile.alert_thresholds) {
          userThresholds = { ...defaultThresholds, ...profile.alert_thresholds }
        }
      }
    } catch (error) {
      console.error("Error fetching user thresholds for alerts:", error)
    }
  }

  const alerts = []
  const latest = healthData[healthData.length - 1]
  const recent = healthData.slice(-24) // Last 24 data points
  
  // Heart rate alerts
  if (latest.heartRate > userThresholds.heartRateMax || latest.heartRate < userThresholds.heartRateMin) {
    alerts.push({
      id: `hr_${latest.heartRate > userThresholds.heartRateMax ? 'high' : 'low'}_${Date.now()}`,
      type: 'warning',
      title: `Heart Rate ${latest.heartRate > userThresholds.heartRateMax ? 'Elevated' : 'Low'}`,
      message: `Heart rate is ${latest.heartRate} bpm, ${latest.heartRate > userThresholds.heartRateMax ? 'above' : 'below'} normal range (${userThresholds.heartRateMin}-${userThresholds.heartRateMax} bpm)`,
      timestamp: latest.timestamp,
      metric: 'heartRate',
      value: latest.heartRate
    })
  }
  
  // Blood pressure alerts
  const [systolic, diastolic] = latest.bloodPressure.split("/").map(Number)
  if (systolic > userThresholds.bpSystolicMax || diastolic > userThresholds.bpDiastolicMax) {
    alerts.push({
      id: `bp_high_${Date.now()}`,
      type: 'alert',
      title: 'High Blood Pressure',
      message: `Blood pressure is ${latest.bloodPressure}, above target range (${userThresholds.bpSystolicMax}/${userThresholds.bpDiastolicMax} mmHg)`,
      timestamp: latest.timestamp,
      metric: 'bloodPressure',
      value: latest.bloodPressure
    })
  }
  
  // Activity pattern alerts
  const avgActivity = recent.reduce((sum, d) => sum + (d.activityLevel || 0), 0) / recent.length
  if (avgActivity < userThresholds.activityLevelMin) {
    alerts.push({
      id: `activity_low_${Date.now()}`,
      type: 'warning',
      title: 'Low Activity Pattern',
      message: 'Activity levels have been consistently low over the past day',
      timestamp: latest.timestamp,
      metric: 'activity',
      value: Math.round(avgActivity)
    })
  }
  
  // Sleep alerts (for daily summaries)
  if (latest.sleepHours && latest.sleepHours < userThresholds.sleepHoursMin) {
    alerts.push({
      id: `sleep_short_${Date.now()}`,
      type: 'warning',
      title: 'Insufficient Sleep',
      message: `Only ${latest.sleepHours} hours of sleep last night`,
      timestamp: latest.timestamp,
      metric: 'sleep',
      value: latest.sleepHours
    })
  }
  
  // Pattern deviation alerts
  if (recent.length >= 7) {
    const heartRateVariation = calculateVariation(recent.map(d => d.heartRate))
    if (heartRateVariation > 20) {
      alerts.push({
        id: `hr_variation_${Date.now()}`,
        type: 'info',
        title: 'Heart Rate Pattern Change',
        message: 'Heart rate patterns show unusual variation',
        timestamp: latest.timestamp,
        metric: 'heartRate',
        value: Math.round(heartRateVariation)
      })
    }
  }
  
  return alerts.slice(0, 5) // Limit to 5 most recent alerts
}

export const getOverallStatus = async (healthData, user_id) => {
  if (!healthData || healthData.length === 0) return 'good'
  
  const alerts = await getAlerts(healthData, user_id)
  const alertAlerts = alerts.filter(a => a.type === 'alert')
  const warningAlerts = alerts.filter(a => a.type === 'warning')
  
  if (alertAlerts.length > 0) return 'alert'
  if (warningAlerts.length > 1) return 'warning'
  if (warningAlerts.length > 0) return 'warning'
  
  return 'good'
}

const calculateVariation = (values) => {
  if (values.length < 2) return 0
  
  const mean = values.reduce((sum, val) => sum + val, 0) / values.length
  const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length
  return Math.sqrt(variance)
}

// Thresholds for customizable alerts
export const defaultThresholds = {
  heartRateMin: 60,
  heartRateMax: 100,
  bpSystolicMax: 140,
  bpDiastolicMax: 90,
  sleepHoursMin: 6,
  activityLevelMin: 30,
  stepsMin: 5000
}

export const checkCustomThresholds = (data, thresholds = defaultThresholds) => {
  const alerts = []
  
  if (data.heartRate < thresholds.heartRate.min || data.heartRate > thresholds.heartRate.max) {
    alerts.push({
      type: 'threshold',
      metric: 'heartRate',
      value: data.heartRate,
      threshold: thresholds.heartRate
    })
  }
  
  // Add more threshold checks as needed
  
  return alerts
}

