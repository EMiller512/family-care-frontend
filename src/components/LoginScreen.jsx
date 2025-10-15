import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Heart, Shield, LogOut } from 'lucide-react'

const LoginScreen = ({ onLogin, onLogout }) => {
  const handleRoleSelect = (role) => {
    if (role === 'apple-watch-demo') {
      onLogin(role, 'Apple Watch User')
    } else if (role === 'caregiver') {
      onLogin(role, 'Family Caregiver')
    } else if (role === 'parent') {
      onLogin(role, 'Parent/Senior')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1"></div>
            <div className="flex justify-center flex-1">
              <div className="p-3 bg-blue-600 rounded-full">
                <Heart className="h-8 w-8 text-white" />
              </div>
            </div>
            <div className="flex-1 flex justify-end">
              {onLogout && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onLogout}
                  className="flex items-center space-x-1"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </Button>
              )}
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Family Care Monitor</h1>
          <p className="text-gray-600">Keeping families connected and safe</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Welcome</CardTitle>
            <CardDescription>
              Please select your role to continue
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-3">
                <Label>I am a:</Label>
                <div className="grid grid-cols-1 gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-auto p-4 justify-start hover:bg-blue-50"
                    onClick={() => handleRoleSelect('caregiver')}
                  >
                    <Shield className="h-5 w-5 mr-3" />
                    <div className="text-left">
                      <div className="font-medium">Family Caregiver</div>
                      <div className="text-sm text-muted-foreground">
                        Monitor and care for a family member
                      </div>
                    </div>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-auto p-4 justify-start hover:bg-orange-50"
                    onClick={() => handleRoleSelect('parent')}
                  >
                    <Heart className="h-5 w-5 mr-3" />
                    <div className="text-left">
                      <div className="font-medium">Parent/Senior</div>
                      <div className="text-sm text-muted-foreground">
                        View my health information
                      </div>
                    </div>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-auto p-4 justify-start hover:bg-purple-50"
                    onClick={() => handleRoleSelect('apple-watch-demo')}
                  >
                    <div className="h-5 w-5 mr-3 flex items-center justify-center text-lg">⌚</div>
                    <div className="text-left">
                      <div className="font-medium">Apple Watch Demo</div>
                      <div className="text-sm text-muted-foreground">
                        View real Apple Watch health data integration
                      </div>
                    </div>
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center text-sm text-gray-500">
          <p>Demo Version - For demonstration purposes only</p>
        </div>
      </div>
    </div>
  )
}

export default LoginScreen

