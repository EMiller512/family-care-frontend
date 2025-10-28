// Apple Watch Data Service with Realistic Simulation
// Handles real Apple Watch data integration with simulated data for missing metrics

import API_BASE_URL from '../config/api';

// Generate 14 days of dates ending with today
const generateDateRange = () => {
  const dates = [];
  
  // Use actual current date
  const endDate = new Date();
  endDate.setHours(23, 59, 59, 999); // Set to end of day
  
  for (let i = 13; i >= 0; i--) {
    const date = new Date(endDate);
    date.setDate(endDate.getDate() - i);
    // Format as YYYY-MM-DD in local timezone
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    dates.push(`${year}-${month}-${day}`);
  }
  
  return dates;
};

// Generate realistic simulated data for missing metrics
const generateSimulatedHealthData = (dates) => {
  const simulatedData = [];
  
  dates.forEach((date, index) => {
    // Generate realistic but varied data with some concerning values for alert testing
    const dayOfWeek = new Date(date).getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    
    // Blood Pressure - Include some concerning values
    let systolicBP, diastolicBP;
    if (index === 2) {
      // Day 3: High BP for alert testing
      systolicBP = 165;
      diastolicBP = 95;
    } else if (index === 8) {
      // Day 9: Another high BP day
      systolicBP = 155;
      diastolicBP = 92;
    } else if (index === 12) {
      // Day 13: Low BP for variety
      systolicBP = 95;
      diastolicBP = 60;
    } else {
      // Normal range with some variation
      systolicBP = 115 + Math.floor(Math.random() * 20); // 115-135
      diastolicBP = 70 + Math.floor(Math.random() * 15);  // 70-85
    }
    
    // Sleep Hours - Include some concerning values
    let sleepHours;
    if (index === 1) {
      // Day 2: Poor sleep for alert testing
      sleepHours = 4.2;
    } else if (index === 6) {
      // Day 7: Another poor sleep day
      sleepHours = 4.8;
    } else if (index === 10) {
      // Day 11: Very poor sleep
      sleepHours = 3.5;
    } else {
      // Normal sleep with weekend variation
      sleepHours = isWeekend ? 
        7.5 + Math.random() * 1.5 :  // 7.5-9 hours on weekends
        6.5 + Math.random() * 1.5;   // 6.5-8 hours on weekdays
    }
    
    // Weight - Gradual trend with some variation
    const baseWeight = 165;
    const trendWeight = baseWeight + (index * 0.1) + (Math.random() - 0.5) * 2;
    
    // Mood - Scale 1-10
    let mood;
    if (index === 1 || index === 6 || index === 10) {
      // Correlate with poor sleep days
      mood = 4 + Math.floor(Math.random() * 3); // 4-6 (lower mood)
    } else {
      mood = 6 + Math.floor(Math.random() * 4); // 6-9 (good mood)
    }
    
    simulatedData.push({
      date,
      systolicBP,
      diastolicBP,
      sleepHours: Math.round(sleepHours * 10) / 10, // Round to 1 decimal
      weight: Math.round(trendWeight * 10) / 10,
      mood,
      notes: index === 1 ? "Had trouble sleeping" : 
             index === 2 ? "Felt stressed today" :
             index === 6 ? "Didn't sleep well again" :
             index === 8 ? "Feeling anxious" :
             index === 10 ? "Very tired" : ""
    });
  });
  
  return simulatedData;
};

// Combine Apple Watch data with simulated data
export const getCombinedHealthData = async (simulationMode = false) => {
  try {
    // Always fetch Apple Watch data (user_id = 2) for 14 days
    const response = await fetch(`${API_BASE_URL}/api/health/data?user_id=2&days=14`);
    const appleWatchResponse = await response.json();
    
    const dates = generateDateRange();
    
    const simulatedData = simulationMode ? generateSimulatedHealthData(dates) : [];
    
    // Combine Apple Watch data with dates and simulated data
    const combinedData = dates.map((date, index) => {
      // Find ALL entries for this date and aggregate them
      // API may return multiple entries per date, we need to merge them
      const entriesForDate = appleWatchResponse.data?.filter(entry => {
        if (!entry.timestamp) return false;
        const entryDate = entry.timestamp.split('T')[0]; // Extract YYYY-MM-DD
        return entryDate === date;
      }) || [];
      
      // Aggregate data from all entries for this date (prioritize non-null values)
      const aggregatedEntry = entriesForDate.reduce((acc, entry) => {
        return {
          heart_rate: entry.heart_rate || acc.heart_rate,
          steps: entry.steps || acc.steps,
          activity_level: entry.activity_level || acc.activity_level,
          distance: entry.distance || acc.distance,
          blood_pressure_systolic: entry.blood_pressure_systolic || acc.blood_pressure_systolic,
          blood_pressure_diastolic: entry.blood_pressure_diastolic || acc.blood_pressure_diastolic,
          sleep_hours: entry.sleep_hours || acc.sleep_hours,
          mood: entry.mood || acc.mood,
          notes: entry.notes || acc.notes
        };
      }, {});
      
      // Find corresponding simulated data
      const simulatedEntry = simulatedData[index] || {};
      
      // Prioritize manually entered data over simulated data
      const manualBPSystolic = aggregatedEntry.blood_pressure_systolic;
      const manualBPDiastolic = aggregatedEntry.blood_pressure_diastolic;
      const manualSleepHours = aggregatedEntry.sleep_hours;
      const manualMood = aggregatedEntry.mood;
      
      const mergedEntry = {
        date,
        // Apple Watch data (always included when available)
        heart_rate: aggregatedEntry.heart_rate || null,
        steps: aggregatedEntry.steps || null,
        activity_level: aggregatedEntry.activity_level || null,
        distance: aggregatedEntry.distance || null,
        
        // Blood Pressure: Use manually entered data first, then simulated data
        blood_pressure_systolic: manualBPSystolic || (simulationMode ? simulatedEntry.systolicBP : null),
        blood_pressure_diastolic: manualBPDiastolic || (simulationMode ? simulatedEntry.diastolicBP : null),
        
        // Sleep: Use manually entered data first, then simulated data
        sleepHours: manualSleepHours || (simulationMode ? simulatedEntry.sleepHours : null),
        
        // Other data: Use manually entered first, then simulated
        weight: simulationMode ? simulatedEntry.weight : null,
        mood: manualMood || (simulationMode ? simulatedEntry.mood : null),
        notes: aggregatedEntry.notes || (simulationMode ? simulatedEntry.notes : "")
      };
      
      
      return mergedEntry;
    });
    
    return {
      success: true,
      data: combinedData,
      summary: {
        totalDays: combinedData.length,
        appleWatchDays: appleWatchResponse.data ? appleWatchResponse.data.length : 0,
        simulatedDays: simulationMode ? dates.length : 0
      }
    };
    
  } catch (error) {
    console.error('Error fetching combined health data:', error);
    return {
      success: false,
      error: error.message,
      data: []
    };
  }
};

// Get latest health data for dashboard cards
export const getLatestHealthData = async (simulationMode = false) => {
  const result = await getCombinedHealthData(simulationMode);
  
  if (result.success && result.data.length > 0) {
    // Return the most recent day's data
    return result.data[result.data.length - 1];
  }
  
  return null;
};

// Generate alerts based on combined data
export const checkHealthAlerts = (healthData) => {
  const alerts = [];
  
  if (!healthData) return alerts;
  
  // Heart Rate alerts (Apple Watch data)
  if (healthData.heart_rate) {
    if (healthData.heart_rate > 100) {
      alerts.push({
        type: 'warning',
        category: 'Heart Rate',
        message: `Elevated heart rate: ${healthData.heart_rate} bpm`,
        severity: healthData.heart_rate > 120 ? 'urgent' : 'warning'
      });
    } else if (healthData.heart_rate < 50) {
      alerts.push({
        type: 'warning',
        category: 'Heart Rate',
        message: `Low heart rate: ${healthData.heart_rate} bpm`,
        severity: 'warning'
      });
    }
  }
  
  // Blood Pressure alerts (Simulated data)
  if (healthData.systolicBP && healthData.diastolicBP) {
    if (healthData.systolicBP > 140 || healthData.diastolicBP > 90) {
      alerts.push({
        type: 'urgent',
        category: 'Blood Pressure',
        message: `High blood pressure: ${healthData.systolicBP}/${healthData.diastolicBP}`,
        severity: 'urgent'
      });
    } else if (healthData.systolicBP < 100 || healthData.diastolicBP < 60) {
      alerts.push({
        type: 'warning',
        category: 'Blood Pressure',
        message: `Low blood pressure: ${healthData.systolicBP}/${healthData.diastolicBP}`,
        severity: 'warning'
      });
    }
  }
  
  // Sleep alerts (Simulated data)
  if (healthData.sleepHours) {
    if (healthData.sleepHours < 6) {
      alerts.push({
        type: 'warning',
        category: 'Sleep',
        message: `Insufficient sleep: ${healthData.sleepHours} hours`,
        severity: healthData.sleepHours < 4 ? 'urgent' : 'warning'
      });
    }
  }
  
  // Activity alerts (Apple Watch data)
  if (healthData.steps) {
    if (healthData.steps < 3000) {
      alerts.push({
        type: 'info',
        category: 'Activity',
        message: `Low activity: ${healthData.steps} steps`,
        severity: 'info'
      });
    }
  }
  
  return alerts;
};

// Format date for display
export const formatDate = (dateString) => {
  try {
    // Parse the date string as YYYY-MM-DD and treat it as local date (not UTC)
    // This prevents timezone conversion issues
    const [year, month, day] = dateString.split('-').map(Number);
    const date = new Date(year, month - 1, day); // month is 0-indexed
    
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  } catch (error) {
    return 'Invalid Date';
  }
};

export default {
  getCombinedHealthData,
  getLatestHealthData,
  checkHealthAlerts,
  formatDate
};
