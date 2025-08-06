'use client'

import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart3, Users, FileText, Clock } from 'lucide-react'

const stats = [
  {
    title: 'Total Content',
    value: '1,234',
    description: 'Active content items',
    icon: FileText,
    change: '+12%'
  },
  {
    title: 'Genres',
    value: '24',
    description: 'Content categories',
    icon: BarChart3,
    change: '+2'
  },
  {
    title: 'Watch Ages',
    value: '8',
    description: 'Age classifications',
    icon: Clock,
    change: '0'
  },
  {
    title: 'Active Users',
    value: '5,678',
    description: 'Monthly active users',
    icon: Users,
    change: '+8%'
  }
]

export default function DashboardPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-yellow-400">Dashboard</h1>
          <p className="text-yellow-600 mt-2">Welcome back! Here's what's happening with your content.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <Card key={stat.title} className="bg-gray-900 border-yellow-600">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-yellow-400">
                  {stat.title}
                </CardTitle>
                <stat.icon className="h-4 w-4 text-yellow-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-400">{stat.value}</div>
                <p className="text-xs text-yellow-600 mt-1">
                  {stat.description}
                </p>
                <div className="text-xs text-green-400 mt-1">
                  {stat.change} from last month
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent Activity */}
        <Card className="bg-gray-900 border-yellow-600">
          <CardHeader>
            <CardTitle className="text-yellow-400">Recent Activity</CardTitle>
            <CardDescription className="text-yellow-600">
              Latest content management activities
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { action: 'New content uploaded', item: 'Movie: "Action Hero"', time: '2 hours ago' },
                { action: 'Genre updated', item: 'Action genre modified', time: '4 hours ago' },
                { action: 'Watch age created', item: 'PG-13 classification added', time: '1 day ago' },
                { action: 'Content deleted', item: 'Series: "Old Show"', time: '2 days ago' },
              ].map((activity, index) => (
                <div key={index} className="flex items-center justify-between py-2 border-b border-yellow-600/20 last:border-b-0">
                  <div>
                    <p className="text-sm font-medium text-yellow-400">{activity.action}</p>
                    <p className="text-xs text-yellow-600">{activity.item}</p>
                  </div>
                  <span className="text-xs text-yellow-600">{activity.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
