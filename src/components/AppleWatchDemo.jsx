import React, { useState, useEffect } from 'react';
import { Heart, Activity, TrendingUp, Calendar, ArrowLeft } from 'lucide-react';
import { getCombinedHealthData, formatDate } from '../lib/appleWatchDataService';

const AppleWatchDemo = ({ user, onBack }) => {
  const [healthData, setHealthData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    fetchAppleWatchData();
  }, []);

  const fetchAppleWatchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Use the Apple Watch data service to get properly formatted data
      const result = await getCombinedHealthData(false); // No simulation for demo
      
      console.log('Apple Watch Demo - Data fetched:', result);
      console.log('Apple Watch Demo - First entry:', result.data?.[0]);
      console.log('Apple Watch Demo - Last entry:', result.data?.[result.data.length - 1]);
      
      if (result.success && result.data && result.data.length > 0) {
        setHealthData(result.data);
        generateSummary(result.data);
      } else {
        setError('No Apple Watch data found');
      }
    } catch (error) {
      console.error('Error fetching Apple Watch data:', error);
      setError('Failed to load Apple Watch data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const generateSummary = (data) => {
    if (!data || data.length === 0) return;

    const heartRates = data.filter(d => d.heart_rate && d.heart_rate > 0).map(d => d.heart_rate);
    const stepCounts = data.filter(d => d.steps && d.steps > 0).map(d => d.steps);
    const activityLevels = data.filter(d => d.activity_level && d.activity_level > 0).map(d => d.activity_level);

    setSummary({
      totalDays: data.length,
      avgHeartRate: heartRates.length > 0 ? Math.round(heartRates.reduce((a, b) => a + b, 0) / heartRates.length) : null,
      totalSteps: stepCounts.reduce((a, b) => a + b, 0),
      avgSteps: stepCounts.length > 0 ? Math.round(stepCounts.reduce((a, b) => a + b, 0) / stepCounts.length) : null,
      avgActivity: activityLevels.length > 0 ? Math.round(activityLevels.reduce((a, b) => a + b, 0) / activityLevels.length) : null,
      dateRange: data.length > 0 ? {
        start: data[0].date,
        end: data[data.length - 1].date
      } : null
    });
  };

  // formatDate is now imported from appleWatchDataService

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Apple Watch data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{error}</span>
          </div>
          <button 
            onClick={fetchAppleWatchData}
            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded"
          >
            Retry
          </button>
          {onBack && (
            <button 
              onClick={onBack}
              className="ml-4 bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded"
            >
              Go Back
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">⌚</span>
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Apple Watch Demo</h1>
                  <p className="text-sm text-gray-500">Real health data integration</p>
                </div>
              </div>
            </div>
            {onBack && (
              <button 
                onClick={onBack}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Summary Cards */}
        {summary && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <Heart className="h-8 w-8 text-red-500" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Average Heart Rate</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {summary.avgHeartRate ? `${summary.avgHeartRate} bpm` : 'N/A'}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <Activity className="h-8 w-8 text-green-500" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Steps</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {summary.totalSteps ? summary.totalSteps.toLocaleString() : 'N/A'}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <TrendingUp className="h-8 w-8 text-blue-500" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Activity Level</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {summary.avgActivity ? `${summary.avgActivity}/100` : 'N/A'}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <Calendar className="h-8 w-8 text-purple-500" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Data Period</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {summary.totalDays} days
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Data Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Daily Health Data</h3>
            <p className="text-sm text-gray-500">
              {healthData.length > 0 
                ? `${healthData.length} days of continuous monitoring` 
                : 'No data available'
              }
            </p>
          </div>
          
          {healthData.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Heart Rate (bpm)
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Steps
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Activity Level
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Distance (miles)
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {healthData.map((day, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {formatDate(day.date)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {day.heart_rate ? `${day.heart_rate}` : 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {day.steps ? day.steps.toLocaleString() : 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {day.activity_level ? `${day.activity_level}/100` : 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {day.distance ? `${day.distance}` : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-6 py-8 text-center">
              <p className="text-gray-500">No Apple Watch data available</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AppleWatchDemo;
