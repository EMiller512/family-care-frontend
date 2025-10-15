import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import API_BASE_URL from '../config/api'
import { 
  AlertTriangle, 
  AlertCircle, 
  Info, 
  CheckCircle, 
  X,
  Clock,
  Heart,
  Activity,
  Moon,
  TrendingDown
} from 'lucide-react'

const AlertsPanel = ({ alerts, onRefresh }) => {
  const [dismissedAlerts, setDismissedAlerts] = useState(new Set())

  const getAlertIcon = (type) => {
    switch (type) {
      case 'alert':
        return <AlertTriangle className="h-5 w-5 text-red-500" />
      case 'warning':
        return <AlertCircle className="h-5 w-5 text-yellow-500" />
      case 'info':
        return <Info className="h-5 w-5 text-blue-500" />
      default:
        return <Info className="h-5 w-5 text-blue-500" />
    }
  }

  const getMetricIcon = (metric) => {
    switch (metric) {
      case 'heartRate':
        return <Heart className="h-4 w-4" />
      case 'bloodPressure':
        return <Activity className="h-4 w-4" />
      case 'sleep':
        return <Moon className="h-4 w-4" />
      case 'activity':
        return <TrendingDown className="h-4 w-4" />
      default:
        return <Activity className="h-4 w-4" />
    }
  }

  const getAlertBadgeVariant = (type) => {
    switch (type) {
      case 'alert':
        return 'destructive'
      case 'warning':
        return 'secondary'
      case 'info':
        return 'outline'
      default:
        return 'outline'
    }
  }

  const handleDismissAlert = async (alertId) => {
    try {
      // Delete alert from backend
      const response = await fetch(`${API_BASE_URL}/api/alerts/${alertId}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        // Add to dismissed set for immediate UI update
        setDismissedAlerts(prev => new Set([...prev, alertId]))
        
        // Refresh data to update status
        if (onRefresh) {
          onRefresh()
        }
      } else {
        console.error('Failed to dismiss alert:', await response.text())
      }
    } catch (error) {
      console.error('Error dismissing alert:', error)
    }
  }

  const activeAlerts = alerts.filter(alert => !dismissedAlerts.has(alert.id))
  const criticalAlerts = activeAlerts.filter(alert => alert.type === 'alert')
  const warningAlerts = activeAlerts.filter(alert => alert.type === 'warning')
  const infoAlerts = activeAlerts.filter(alert => alert.type === 'info')

  return (
    <div className="space-y-6">
      {/* Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Alert Summary</CardTitle>
          <CardDescription>
            Current status and notifications for your loved one
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center space-x-3 p-3 bg-red-50 rounded-lg">
              <AlertTriangle className="h-6 w-6 text-red-500" />
              <div>
                <div className="font-semibold text-red-800">{criticalAlerts.length}</div>
                <div className="text-sm text-red-600">Urgent Alerts</div>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg">
              <AlertCircle className="h-6 w-6 text-yellow-500" />
              <div>
                <div className="font-semibold text-yellow-800">{warningAlerts.length}</div>
                <div className="text-sm text-yellow-600">Warnings</div>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
              <Info className="h-6 w-6 text-blue-500" />
              <div>
                <div className="font-semibold text-blue-800">{infoAlerts.length}</div>
                <div className="text-sm text-blue-600">Information</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Active Alerts */}
      {activeAlerts.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">All Clear!</h3>
              <p className="text-gray-600">
                No active alerts at this time. Everything looks normal.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {/* Urgent Alerts First */}
          {criticalAlerts.map(alert => (
            <Card key={alert.id} className="border-red-200 bg-red-50">
              <CardContent className="pt-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    {getAlertIcon(alert.type)}
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-semibold text-red-800">{alert.title}</h4>
                        <Badge variant={getAlertBadgeVariant(alert.type)}>
                          {alert.type === 'alert' ? 'URGENT' : alert.type.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-red-700 mb-2">{alert.message}</p>
                      <div className="flex items-center space-x-4 text-sm text-red-600">
                        <div className="flex items-center space-x-1">
                          {getMetricIcon(alert.metric)}
                          <span>Value: {alert.value}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="h-4 w-4" />
                          <span>{new Date(alert.timestamp).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDismissAlert(alert.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Warning Alerts */}
          {warningAlerts.map(alert => (
            <Card key={alert.id} className="border-yellow-200 bg-yellow-50">
              <CardContent className="pt-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    {getAlertIcon(alert.type)}
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-semibold text-yellow-800">{alert.title}</h4>
                        <Badge variant={getAlertBadgeVariant(alert.type)}>
                          {alert.type === 'alert' ? 'URGENT' : alert.type.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-yellow-700 mb-2">{alert.message}</p>
                      <div className="flex items-center space-x-4 text-sm text-yellow-600">
                        <div className="flex items-center space-x-1">
                          {getMetricIcon(alert.metric)}
                          <span>Value: {alert.value}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="h-4 w-4" />
                          <span>{new Date(alert.timestamp).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDismissAlert(alert.id)}
                    className="text-yellow-600 hover:text-yellow-800"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Info Alerts */}
          {infoAlerts.map(alert => (
            <Card key={alert.id} className="border-blue-200 bg-blue-50">
              <CardContent className="pt-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    {getAlertIcon(alert.type)}
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-semibold text-blue-800">{alert.title}</h4>
                        <Badge variant={getAlertBadgeVariant(alert.type)}>
                          {alert.type === 'alert' ? 'URGENT' : alert.type.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-blue-700 mb-2">{alert.message}</p>
                      <div className="flex items-center space-x-4 text-sm text-blue-600">
                        <div className="flex items-center space-x-1">
                          {getMetricIcon(alert.metric)}
                          <span>Value: {alert.value}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="h-4 w-4" />
                          <span>{new Date(alert.timestamp).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDismissAlert(alert.id)}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Recommendations */}
      {activeAlerts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recommended Actions</CardTitle>
            <CardDescription>
              Based on current alerts, consider these actions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {criticalAlerts.length > 0 && (
                <div className="p-3 bg-red-50 rounded-lg border border-red-200">
                  <div className="flex items-center space-x-2 mb-2">
                    <AlertTriangle className="h-4 w-4 text-red-500" />
                    <span className="font-medium text-red-800">Immediate Action Required</span>
                  </div>
                  <p className="text-sm text-red-700">
                    Consider contacting your loved one or their healthcare provider immediately.
                  </p>
                </div>
              )}
              {warningAlerts.length > 0 && (
                <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <div className="flex items-center space-x-2 mb-2">
                    <AlertCircle className="h-4 w-4 text-yellow-500" />
                    <span className="font-medium text-yellow-800">Monitor Closely</span>
                  </div>
                  <p className="text-sm text-yellow-700">
                    Keep an eye on these patterns and check in with your loved one soon.
                  </p>
                </div>
              )}
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center space-x-2 mb-2">
                  <Info className="h-4 w-4 text-blue-500" />
                  <span className="font-medium text-blue-800">General Tips</span>
                </div>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Regular check-ins help maintain peace of mind</li>
                  <li>• Encourage consistent daily routines</li>
                  <li>• Share concerning patterns with healthcare providers</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default AlertsPanel

