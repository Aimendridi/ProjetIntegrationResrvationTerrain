'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertCircle, CheckCircle } from 'lucide-react'

export default function SetupPage() {
  const [email, setEmail] = useState('test@example.com')
  const [password, setPassword] = useState('Test1234')
  const [role, setRole] = useState<'client' | 'owner' | 'admin'>('client')
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleCreateTestUser = async () => {
    setIsLoading(true)
    setMessage(null)

    try {
      const response = await fetch('/api/setup/create-test-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role }),
      })

      const data = await response.json()

      if (!response.ok) {
        setMessage({
          type: 'error',
          text: data.error || 'Failed to create test user',
        })
        return
      }

      setMessage({
        type: 'success',
        text: `Test account created. Use these credentials to login:\n\nEmail: ${email}\nPassword: ${password}`,
      })

      // Clear form
      setEmail('test@example.com')
      setPassword('Test1234')
    } catch (error) {
      setMessage({
        type: 'error',
        text: 'An error occurred while creating the test user',
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted p-6">
      <div className="max-w-2xl mx-auto">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl">SmartTerrain Setup</CardTitle>
            <CardDescription>
              Create a test account to explore the application
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Instructions */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                Welcome! Fill in the form below to create a test account and start exploring SmartTerrain.
                If setup reports missing Supabase configuration, copy .env.example to .env.local and add your project keys.
              </p>
            </div>

            {/* Form */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Email Address
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="test@example.com"
                  disabled={isLoading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Password (minimum 6 characters)
                </label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter a password"
                  disabled={isLoading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Account Type
                </label>
                <div className="flex gap-4">
                  {(['client', 'owner', 'admin'] as const).map((r) => (
                    <label key={r} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        value={r}
                        checked={role === r}
                        onChange={(e) => setRole(e.target.value as typeof role)}
                        disabled={isLoading}
                        className="w-4 h-4"
                      />
                      <span className="text-sm capitalize">{r}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Message */}
            {message && (
              <div
                className={`rounded-lg p-4 flex gap-3 ${
                  message.type === 'success'
                    ? 'bg-green-50 border border-green-200'
                    : 'bg-red-50 border border-red-200'
                }`}
              >
                {message.type === 'success' ? (
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                )}
                <div className="text-sm whitespace-pre-line">
                  <p
                    className={
                      message.type === 'success' ? 'text-green-800' : 'text-red-800'
                    }
                  >
                    {message.text}
                  </p>
                </div>
              </div>
            )}

            {/* Button */}
            <Button
              onClick={handleCreateTestUser}
              disabled={isLoading || !email || !password || password.length < 6}
              className="w-full"
              size="lg"
            >
              {isLoading ? 'Creating Account...' : 'Create Test Account'}
            </Button>

            {/* Next Steps */}
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <h3 className="font-medium text-sm mb-2 text-amber-900">Next Steps:</h3>
              <ol className="text-sm text-amber-800 space-y-1 list-decimal list-inside">
                <li>Create your test account above</li>
                <li>Go to the <a href="/auth/login" className="underline font-medium">login page</a></li>
                <li>Enter your email and password</li>
                <li>Explore the SmartTerrain platform!</li>
              </ol>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
