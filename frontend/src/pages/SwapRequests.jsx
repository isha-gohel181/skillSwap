import React, { useState, useEffect } from 'react';
import { swapAPI } from '../services/api';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '../components/ui/avatar';
import { Alert, AlertDescription } from '../components/ui/alert';
import { 
  MessageSquare, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Trash2, 
  Calendar,
  ArrowRight,
  Star
} from 'lucide-react';
import { toast } from 'sonner';

const SwapRequests = () => {
  const [swapRequests, setSwapRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('received');

  useEffect(() => {
    fetchSwapRequests();
  }, [activeTab]);

  const fetchSwapRequests = async () => {
    setLoading(true);
    try {
      const response = await swapAPI.getMySwapRequests({ 
        type: activeTab === 'all' ? 'all' : activeTab 
      });
      setSwapRequests(response.data.swap_requests);
    } catch (error) {
      toast.error('Failed to load swap requests');
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (id, status) => {
    try {
      await swapAPI.respondToSwap(id, status);
      toast.success(`Swap request ${status} successfully`);
      fetchSwapRequests();
    } catch (error) {
      toast.error(error.response?.data?.error || `Failed to ${status} swap request`);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this swap request?')) {
      return;
    }

    try {
      await swapAPI.deleteSwapRequest(id);
      toast.success('Swap request deleted successfully');
      fetchSwapRequests();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to delete swap request');
    }
  };

  const handleMarkCompleted = async (id) => {
    try {
      await swapAPI.markSwapCompleted(id);
      toast.success('Swap marked as completed');
      fetchSwapRequests();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to mark swap as completed');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'cancelled': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return Clock;
      case 'accepted': return CheckCircle;
      case 'rejected': return XCircle;
      case 'completed': return Star;
      default: return Clock;
    }
  };

  const SwapCard = ({ swap }) => {
    const StatusIcon = getStatusIcon(swap.status);
    const isReceived = swap.request_type === 'received';
    const canRespond = isReceived && swap.status === 'pending';
    const canDelete = !isReceived && swap.status === 'pending';
    const canComplete = swap.status === 'accepted';

    return (
      <Card className="hover:shadow-lg transition-shadow">
        <CardContent className="pt-6">
          <div className="space-y-4">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <Avatar className="w-12 h-12">
                  <AvatarImage
                    src={isReceived ? swap.requester_photo : swap.provider_photo}
                    alt={isReceived ? swap.requester_name : swap.provider_name}
                  />
                  <AvatarFallback>
                    {(isReceived ? swap.requester_name : swap.provider_name)
                      .split(' ').map(n => n[0]).join('').toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold">
                    {isReceived ? swap.requester_name : swap.provider_name}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {isReceived ? swap.requester_email : swap.provider_email}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Badge className={`${getStatusColor(swap.status)} flex items-center space-x-1`}>
                  <StatusIcon className="w-3 h-3" />
                  <span className="capitalize">{swap.status}</span>
                </Badge>
              </div>
            </div>

            {/* Swap Details */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-center space-x-4">
                <div className="text-center">
                  <p className="text-sm text-gray-600">
                    {isReceived ? 'They teach' : 'You teach'}
                  </p>
                  <Badge variant="secondary" className="mt-1">
                    {isReceived ? swap.requester_skill : swap.requester_skill}
                  </Badge>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400" />
                <div className="text-center">
                  <p className="text-sm text-gray-600">
                    {isReceived ? 'You teach' : 'They teach'}
                  </p>
                  <Badge variant="outline" className="mt-1">
                    {swap.provider_skill}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Message */}
            {swap.message && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Message:</h4>
                <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
                  {swap.message}
                </p>
              </div>
            )}

            {/* Timestamps */}
            <div className="flex items-center justify-between text-xs text-gray-500">
              <div className="flex items-center">
                <Calendar className="w-3 h-3 mr-1" />
                Requested {new Date(swap.created_at).toLocaleDateString()}
              </div>
              {swap.updated_at !== swap.created_at && (
                <div>
                  Updated {new Date(swap.updated_at).toLocaleDateString()}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex space-x-2">
              {canRespond && (
                <>
                  <Button
                    size="sm"
                    onClick={() => handleRespond(swap.id, 'accepted')}
                    className="flex-1"
                  >
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Accept
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleRespond(swap.id, 'rejected')}
                    className="flex-1"
                  >
                    <XCircle className="w-4 h-4 mr-1" />
                    Reject
                  </Button>
                </>
              )}
              
              {canComplete && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleMarkCompleted(swap.id)}
                  className="flex-1"
                >
                  <Star className="w-4 h-4 mr-1" />
                  Mark Complete
                </Button>
              )}
              
              {canDelete && (
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleDelete(swap.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const EmptyState = ({ type }) => {
    const icons = {
      received: MessageSquare,
      sent: MessageSquare,
      all: MessageSquare
    };
    
    const Icon = icons[type];
    
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-12">
            <Icon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No {type} swap requests
            </h3>
            <p className="text-gray-500">
              {type === 'received' && "You haven't received any swap requests yet"}
              {type === 'sent' && "You haven't sent any swap requests yet"}
              {type === 'all' && "No swap requests found"}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">My Swap Requests</h1>
        <p className="text-gray-600">
          Manage your skill exchange requests and responses
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {['pending', 'accepted', 'completed', 'rejected'].map((status) => {
          const count = swapRequests.filter(swap => swap.status === status).length;
          const StatusIcon = getStatusIcon(status);
          
          return (
            <Card key={status}>
              <CardContent className="pt-4">
                <div className="flex items-center space-x-2">
                  <StatusIcon className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="text-2xl font-bold">{count}</p>
                    <p className="text-sm text-gray-500 capitalize">{status}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="received">Received</TabsTrigger>
          <TabsTrigger value="sent">Sent</TabsTrigger>
          <TabsTrigger value="all">All</TabsTrigger>
        </TabsList>
        
        <TabsContent value="received" className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : swapRequests.filter(swap => swap.request_type === 'received').length === 0 ? (
            <EmptyState type="received" />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {swapRequests
                .filter(swap => swap.request_type === 'received')
                .map((swap) => (
                  <SwapCard key={swap.id} swap={swap} />
                ))}
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="sent" className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : swapRequests.filter(swap => swap.request_type === 'sent').length === 0 ? (
            <EmptyState type="sent" />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {swapRequests
                .filter(swap => swap.request_type === 'sent')
                .map((swap) => (
                  <SwapCard key={swap.id} swap={swap} />
                ))}
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="all" className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : swapRequests.length === 0 ? (
            <EmptyState type="all" />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {swapRequests.map((swap) => (
                <SwapCard key={swap.id} swap={swap} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SwapRequests;