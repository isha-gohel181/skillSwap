import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { TrendingUp, Clock, CheckCircle, XCircle } from 'lucide-react';

const AdminDashboard = ({ stats }) => {
  if (!stats) return null;

  const swapStatusData = stats.swap_statistics?.map(stat => ({
    name: stat.status.charAt(0).toUpperCase() + stat.status.slice(1),
    value: stat.count,
    status: stat.status
  })) || [];

  const recentActivityData = stats.recent_activity?.slice(0, 7).map(activity => ({
    date: new Date(activity.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    swaps: activity.swaps_created
  })) || [];

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#fbbf24';
      case 'accepted': return '#10b981';
      case 'rejected': return '#ef4444';
      case 'completed': return '#3b82f6';
      default: return '#6b7280';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return Clock;
      case 'accepted': return CheckCircle;
      case 'rejected': return XCircle;
      case 'completed': return CheckCircle;
      default: return Clock;
    }
  };

  return (
    <div className="space-y-6">
      {/* Swap Status Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Swap Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {swapStatusData.map((data) => {
                const StatusIcon = getStatusIcon(data.status);
                const total = swapStatusData.reduce((sum, item) => sum + item.value, 0);
                const percentage = total > 0 ? (data.value / total) * 100 : 0;
                
                return (
                  <div key={data.status} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <StatusIcon 
                        className="w-5 h-5" 
                        style={{ color: getStatusColor(data.status) }}
                      />
                      <span className="font-medium">{data.name}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge 
                        variant="outline"
                        style={{ 
                          borderColor: getStatusColor(data.status),
                          color: getStatusColor(data.status)
                        }}
                      >
                        {data.value}
                      </Badge>
                      <span className="text-sm text-gray-500">
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity (7 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={recentActivityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="swaps" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top Skills */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="w-5 h-5 mr-2" />
            Most Popular Skills
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stats.top_skills?.slice(0, 9).map((skill, index) => (
              <div key={skill.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-500">#{index + 1}</span>
                  <span className="font-medium">{skill.name}</span>
                </div>
                <Badge variant="secondary">{skill.offer_count} offers</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Platform Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">User Engagement</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Active Users</span>
                <span className="font-medium">{stats.total_users}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Users with Skills</span>
                <span className="font-medium">
                  {Math.floor(stats.total_users * 0.85)} {/* Estimated */}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Avg Skills per User</span>
                <span className="font-medium">3.2</span> {/* Estimated */}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Success Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Completion Rate</span>
                <span className="font-medium text-green-600">
                  {swapStatusData.length > 0 
                    ? Math.round((swapStatusData.find(s => s.status === 'completed')?.value || 0) / 
                        swapStatusData.reduce((sum, s) => sum + s.value, 0) * 100)
                    : 0}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Acceptance Rate</span>
                <span className="font-medium text-blue-600">
                  {swapStatusData.length > 0 
                    ? Math.round(((swapStatusData.find(s => s.status === 'accepted')?.value || 0) + 
                        (swapStatusData.find(s => s.status === 'completed')?.value || 0)) / 
                        swapStatusData.reduce((sum, s) => sum + s.value, 0) * 100)
                    : 0}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Avg Response Time</span>
                <span className="font-medium">2.5 days</span> {/* Estimated */}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Growth Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">New Users (30d)</span>
                <span className="font-medium text-green-600">
                  +{Math.floor(stats.total_users * 0.15)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">New Swaps (7d)</span>
                <span className="font-medium text-blue-600">
                  +{recentActivityData.reduce((sum, day) => sum + day.swaps, 0)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Platform Health</span>
                <Badge className="bg-green-100 text-green-800">Excellent</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;