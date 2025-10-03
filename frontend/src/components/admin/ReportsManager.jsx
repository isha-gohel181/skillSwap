import React, { useState } from 'react';
import { adminAPI } from '../../services/api';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { 
  FileText, 
  Download, 
  Calendar, 
  Users, 
  MessageSquare, 
  BarChart3,
  Loader2,
  TrendingUp,
  Activity
} from 'lucide-react';
import { toast } from 'sonner';

const ReportsManager = () => {
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [filters, setFilters] = useState({
    report_type: '',
    start_date: '',
    end_date: ''
  });

  const reportTypes = [
    {
      value: 'user_activity',
      label: 'User Activity Report',
      description: 'Detailed user statistics and engagement metrics',
      icon: Users
    },
    {
      value: 'swap_stats',
      label: 'Swap Statistics',
      description: 'Swap request trends and completion rates',
      icon: BarChart3
    },
    {
      value: 'feedback_logs',
      label: 'Feedback Logs',
      description: 'User feedback and rating history',
      icon: MessageSquare
    }
  ];

  const generateReport = async () => {
    if (!filters.report_type) {
      toast.error('Please select a report type');
      return;
    }

    setLoading(true);
    try {
      const response = await adminAPI.getReports(filters);
      setReportData(response.data);
      toast.success('Report generated successfully');
    } catch (error) {
      toast.error('Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = () => {
    if (!reportData) return;

    const dataStr = JSON.stringify(reportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filters.report_type}_report_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast.success('Report downloaded successfully');
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString();
  };

  const renderReportContent = () => {
    if (!reportData) return null;

    switch (filters.report_type) {
      case 'user_activity':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="pt-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold">{reportData.data.length}</p>
                    <p className="text-sm text-gray-500">Total Users</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold">
                      {Math.round(reportData.data.reduce((sum, user) => sum + (user.total_swaps || 0), 0) / reportData.data.length)}
                    </p>
                    <p className="text-sm text-gray-500">Avg Swaps per User</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold">
                      {reportData.data.filter(user => (user.avg_rating_received || 0) >= 4).length}
                    </p>
                    <p className="text-sm text-gray-500">High Rated Users</p>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle>User Activity Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-2">User</th>
                        <th className="text-left p-2">Email</th>
                        <th className="text-left p-2">Total Swaps</th>
                        <th className="text-left p-2">Feedback Given</th>
                        <th className="text-left p-2">Avg Rating</th>
                        <th className="text-left p-2">Joined</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportData.data.slice(0, 10).map((user, index) => (
                        <tr key={index} className="border-b">
                          <td className="p-2 font-medium">{user.name}</td>
                          <td className="p-2 text-gray-600">{user.email}</td>
                          <td className="p-2">{user.total_swaps || 0}</td>
                          <td className="p-2">{user.feedback_given || 0}</td>
                          <td className="p-2">
                            {user.avg_rating_received ? 
                              <Badge variant="outline">{parseFloat(user.avg_rating_received).toFixed(1)}</Badge> 
                              : 'N/A'
                            }
                          </td>
                          <td className="p-2">{formatDate(user.created_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {reportData.data.length > 10 && (
                  <p className="text-sm text-gray-500 mt-2">
                    Showing first 10 of {reportData.data.length} users. Download full report for complete data.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        );

      case 'swap_stats':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="pt-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold">
                      {reportData.data.reduce((sum, day) => sum + day.total_requests, 0)}
                    </p>
                    <p className="text-sm text-gray-500">Total Requests</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">
                      {reportData.data.reduce((sum, day) => sum + day.accepted, 0)}
                    </p>
                    <p className="text-sm text-gray-500">Accepted</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-600">
                      {reportData.data.reduce((sum, day) => sum + day.completed, 0)}
                    </p>
                    <p className="text-sm text-gray-500">Completed</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-red-600">
                      {reportData.data.reduce((sum, day) => sum + day.rejected, 0)}
                    </p>
                    <p className="text-sm text-gray-500">Rejected</p>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle>Daily Swap Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-2">Date</th>
                        <th className="text-left p-2">Total Requests</th>
                        <th className="text-left p-2">Accepted</th>
                        <th className="text-left p-2">Rejected</th>
                        <th className="text-left p-2">Completed</th>
                        <th className="text-left p-2">Success Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportData.data.slice(0, 10).map((day, index) => {
                        const successRate = day.total_requests > 0 
                          ? ((day.accepted + day.completed) / day.total_requests * 100).toFixed(1)
                          : '0.0';
                        
                        return (
                          <tr key={index} className="border-b">
                            <td className="p-2 font-medium">{formatDate(day.date)}</td>
                            <td className="p-2">{day.total_requests}</td>
                            <td className="p-2 text-green-600">{day.accepted}</td>
                            <td className="p-2 text-red-600">{day.rejected}</td>
                            <td className="p-2 text-blue-600">{day.completed}</td>
                            <td className="p-2">
                              <Badge variant="outline" className="text-xs">
                                {successRate}%
                              </Badge>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 'feedback_logs':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="pt-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold">{reportData.data.length}</p>
                    <p className="text-sm text-gray-500">Total Feedback</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold">
                      {reportData.data.length > 0 
                        ? (reportData.data.reduce((sum, f) => sum + f.rating, 0) / reportData.data.length).toFixed(1)
                        : '0.0'
                      }
                    </p>
                    <p className="text-sm text-gray-500">Average Rating</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold">
                      {reportData.data.filter(f => f.rating >= 4).length}
                    </p>
                    <p className="text-sm text-gray-500">Positive Reviews</p>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle>Recent Feedback</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {reportData.data.slice(0, 10).map((feedback, index) => (
                    <div key={index} className="border rounded-lg p-3">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-medium">{feedback.reviewer_name} → {feedback.reviewee_name}</p>
                          <p className="text-sm text-gray-500">{formatDate(feedback.created_at)}</p>
                        </div>
                        <div className="flex items-center space-x-1">
                          {Array.from({ length: 5 }, (_, i) => (
                            <div
                              key={i}
                              className={`w-3 h-3 rounded-full ${
                                i < feedback.rating ? 'bg-yellow-400' : 'bg-gray-200'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      {feedback.comment && (
                        <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                          "{feedback.comment}"
                        </p>
                      )}
                    </div>
                  ))}
                </div>
                {reportData.data.length > 10 && (
                  <p className="text-sm text-gray-500 mt-2">
                    Showing first 10 of {reportData.data.length} feedback entries.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Reports Manager</h2>
          <p className="text-gray-600">Generate and download platform analytics reports</p>
        </div>
        {reportData && (
          <Button onClick={downloadReport} variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Download Report
          </Button>
        )}
      </div>

      {/* Report Generation Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <FileText className="w-5 h-5 mr-2" />
            Generate Report
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Report Type</Label>
              <Select 
                value={filters.report_type} 
                onValueChange={(value) => setFilters(prev => ({ ...prev, report_type: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select report type" />
                </SelectTrigger>
                <SelectContent>
                  {reportTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center space-x-2">
                        <type.icon className="w-4 h-4" />
                        <span>{type.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Input
                type="date"
                value={filters.start_date}
                onChange={(e) => setFilters(prev => ({ ...prev, start_date: e.target.value }))}
              />
            </div>
            
            <div className="space-y-2">
              <Label>End Date</Label>
              <Input
                type="date"
                value={filters.end_date}
                onChange={(e) => setFilters(prev => ({ ...prev, end_date: e.target.value }))}
              />
            </div>
            
            <div className="flex items-end">
              <Button onClick={generateReport} disabled={loading} className="w-full">
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Generate Report
              </Button>
            </div>
          </div>

          {/* Report Type Descriptions */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            {reportTypes.map((type) => (
              <div 
                key={type.value}
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                  filters.report_type === type.value 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setFilters(prev => ({ ...prev, report_type: type.value }))}
              >
                <div className="flex items-start space-x-3">
                  <div className="p-2 bg-gray-100 rounded">
                    <type.icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-medium text-sm">{type.label}</h3>
                    <p className="text-xs text-gray-500 mt-1">{type.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Report Results */}
      {reportData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <BarChart3 className="w-5 h-5 mr-2" />
                Report Results
              </div>
              <Badge variant="outline">
                Generated: {new Date(reportData.generated_at).toLocaleString()}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {renderReportContent()}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ReportsManager;