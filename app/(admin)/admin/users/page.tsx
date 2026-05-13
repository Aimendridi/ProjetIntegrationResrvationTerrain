'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Mail, User, AlertCircle } from 'lucide-react'

interface User {
  id: string
  email: string
  first_name?: string
  last_name?: string
  role: 'admin' | 'client' | 'owner'
  is_active: boolean
  created_at: string
}

const ROLE_COLORS = {
  admin: 'bg-red-100 text-red-800',
  owner: 'bg-blue-100 text-blue-800',
  client: 'bg-green-100 text-green-800',
}

function AdminUsersContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const roleFilter = searchParams.get('role') as 'admin' | 'client' | 'owner' | null

  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    async function loadUsers() {
      try {
        const authResponse = await fetch('/api/auth/user-info')

        if (!authResponse.ok) {
          router.push('/auth/login')
          return
        }

        const currentUser = await authResponse.json()
        if (currentUser.role !== 'admin') {
          router.push('/auth/login')
          return
        }

        const response = await fetch('/api/admin/users')
        if (response.ok) {
          const data = await response.json()
          setUsers(data)
        }
      } catch (error) {
        console.error('Error loading users:', error)
      } finally {
        setLoading(false)
      }
    }

    loadUsers()
  }, [router])

  const filteredUsers = users.filter((user) => {
    const matchesRole = !roleFilter || user.role === roleFilter
    const matchesSearch =
      search === '' ||
      user.email.toLowerCase().includes(search.toLowerCase()) ||
      `${user.first_name} ${user.last_name}`.toLowerCase().includes(search.toLowerCase())
    return matchesRole && matchesSearch
  })

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 bg-background/95 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <Link href="/admin/dashboard" className="font-bold text-2xl text-primary">
            SmartTerrain Admin
          </Link>
          <Link href="/admin/dashboard">
            <Button variant="ghost">Back</Button>
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Title */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">User Management</h1>
          <p className="text-muted-foreground">
            Manage user accounts, roles, and permissions
          </p>
        </div>

        {/* Search & Filter */}
        <div className="space-y-4 mb-8">
          <div>
            <label className="text-sm font-medium block mb-2">Search Users</label>
            <Input
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant={!roleFilter ? 'default' : 'outline'}
              onClick={() => router.push('/admin/users')}
            >
              All Users ({users.length})
            </Button>
            <Button
              variant={roleFilter === 'admin' ? 'default' : 'outline'}
              onClick={() => router.push('/admin/users?role=admin')}
            >
              Admins ({users.filter((u) => u.role === 'admin').length})
            </Button>
            <Button
              variant={roleFilter === 'owner' ? 'default' : 'outline'}
              onClick={() => router.push('/admin/users?role=owner')}
            >
              Owners ({users.filter((u) => u.role === 'owner').length})
            </Button>
            <Button
              variant={roleFilter === 'client' ? 'default' : 'outline'}
              onClick={() => router.push('/admin/users?role=client')}
            >
              Clients ({users.filter((u) => u.role === 'client').length})
            </Button>
          </div>
        </div>

        {/* Users Table */}
        {filteredUsers.length > 0 ? (
          <div className="space-y-3">
            {filteredUsers.map((user) => (
              <Card key={user.id} className="hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                          <User className="w-5 h-5 text-muted-foreground" />
                        </div>
                        <div>
                          <h3 className="font-semibold">
                            {user.first_name && user.last_name
                              ? `${user.first_name} ${user.last_name}`
                              : 'Unknown User'}
                          </h3>
                          <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                            <Mail className="w-3 h-3" />
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                            ROLE_COLORS[user.role]
                          }`}
                        >
                          {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                        </span>
                        <p className="text-xs text-muted-foreground mt-2">
                          Joined {new Date(user.created_at).toLocaleDateString()}
                        </p>
                      </div>

                      {!user.is_active && (
                        <div className="text-red-600" title="Inactive user">
                          <AlertCircle className="w-5 h-5" />
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-dashed">
            <CardHeader className="text-center py-12">
              <CardTitle>No Users Found</CardTitle>
              <CardDescription className="mt-2">
                {search
                  ? 'No users match your search criteria'
                  : 'No users in this category'}
              </CardDescription>
            </CardHeader>
          </Card>
        )}
      </main>
    </div>
  )
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <AdminUsersContent />
    </Suspense>
  )
}
