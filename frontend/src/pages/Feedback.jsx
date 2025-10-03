import React, { useState, useEffect } from 'react';
import { feedbackAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '../components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { Star, MessageSquare, Calendar, PlusCircle } from 'lucide-react';
import { toast } from 'sonner';
import FeedbackForm from '../components/feedback/FeedbackForm';

const Feedback = () => {
  const { user } = useAuth();
  const [myFeedback, setMyFeedback] = useState([]);
  const [pendingFeedback, setPendingFeedback] = useState([]);
  const [userStats, setUserStats] = useState({ average_rating: 0, total_reviews: 0 });
  const [loading, setLoading] = useState(true);
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [selectedSwap, setSelectedSwap] = useState(null);

  useEffect(() => {
    fetchFeedbackData();
  }, []);

  const fetchFeedbackData = async () => {
    setLoading(true);
    try {
      const [myFeedbackResponse, pendingResponse, statsResponse] = await Promise.all([
        feedbackAPI.getMyFeedback({ type: 'received' }),
        feedbackAPI.getPendingFeedback(),
        feedbackAPI.getUserFeedback(user.id)
      ]);
      
      setMyFeedback(myFeedbackResponse.data.feedback);
      setPendingFeedback(pendingResponse.data.pending_feedback);
      setUserStats(statsResponse.data.statistics);
    } catch (error) {
      toast.error('Failed to load feedback data');
    } finally {
      setLoading(false);
    }
  };

  const handleFeedbackSubmitted = () => {
    setShowFeedbackForm(false);
    setSelectedSwap(null);
    fetchFeedbackData();
    toast.success('Feedback submitted successfully!');
  };

  const openFeedbackForm = (swap) => {
    setSelectedSwap(swap);
    setShowFeedbackForm(true);
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
        }`}
      />
    ));
  };

  const FeedbackCard = ({ feedback }) => (
    <Card>
      <CardContent className="pt-6">
        <div className="space-y-4">
          <div className="flex items-start space-x-4">
            <Avatar className="w-12 h-12">
              <AvatarImage
                src={feedback.reviewer_photo ? `http://localhost:3000/uploads/profiles/${feedback.reviewer_photo}` : ''}
                alt={feedback.reviewer_name}
              />
              <AvatarFallback>
                {feedback.reviewer_name.split(' ').map(n => n[0]).join('').toUpperCase()}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{feedback.reviewer_name}</h3>
                <div className="flex items-center space-x-1">
                  {renderStars(feedback.rating)}
                </div>
              </div>
              
              {feedback.comment && (
                <p className="text-gray-600">{feedback.comment}</p>
              )}
              
              <div className="flex items-center text-sm text-gray-500">
                <Calendar className="w-4 h-4 mr-1" />
                {new Date(feedback.created_at).toLocaleDateString()}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const PendingFeedbackCard = ({ swap }) => (
    <Card>
      <CardContent className="pt-6">
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3">
              <Avatar className="w-10 h-10">
                <AvatarFallback>
                  {swap.other_party_name.split(' ').map(n => n[0]).join('').toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-medium">{swap.other_party_name}</h3>
                <p className="text-sm text-gray-500">
                  Swap completed {new Date(swap.completed_at).toLocaleDateString()}
                </p>
              </div>
            </div>
            
            <Button
              size="sm"
              onClick={() => openFeedbackForm(swap)}
            >
              <PlusCircle className="w-4 h-4 mr-1" />
              Give Feedback
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Feedback & Ratings</h1>
        <p className="text-gray-600">
          View your ratings and give feedback to others
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Star className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {userStats.average_rating ? userStats.average_rating.toFixed(1) : '0.0'}
                </p>
                <p className="text-sm text-gray-500">Average Rating</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <MessageSquare className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{userStats.total_reviews}</p>
                <p className="text-sm text-gray-500">Total Reviews</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <PlusCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{pendingFeedback.length}</p>
                <p className="text-sm text-gray-500">Pending Feedback</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Rating Distribution */}
      {userStats.rating_distribution && userStats.rating_distribution.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Rating Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {[5, 4, 3, 2, 1].map((rating) => {
                const distribution = userStats.rating_distribution.find(d => d.rating === rating);
                const count = distribution ? distribution.count : 0;
                const percentage = userStats.total_reviews > 0 ? (count / userStats.total_reviews) * 100 : 0;
                
                return (
                  <div key={rating} className="flex items-center space-x-3">
                    <div className="flex items-center space-x-1 w-16">
                      <span className="text-sm">{rating}</span>
                      <Star className="w-3 h-3 text-yellow-400 fill-current" />
                    </div>
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-yellow-400 h-2 rounded-full"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="text-sm text-gray-500 w-8">{count}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <Tabs defaultValue="received" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="received">Feedback Received</TabsTrigger>
          <TabsTrigger value="pending">Pending Feedback</TabsTrigger>
        </TabsList>
        
        <TabsContent value="received" className="space-y-4">
          {myFeedback.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-12">
                  <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No feedback received yet
                  </h3>
                  <p className="text-gray-500">
                    Complete skill swaps to start receiving feedback from other users
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {myFeedback.map((feedback, index) => (
                <FeedbackCard key={index} feedback={feedback} />
              ))}
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="pending" className="space-y-4">
          {pendingFeedback.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-12">
                  <PlusCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No pending feedback
                  </h3>
                  <p className="text-gray-500">
                    You're all caught up! New completed swaps will appear here
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              <div className="text-sm text-gray-600 mb-4">
                Please provide feedback for your completed skill swaps
              </div>
              <div className="grid grid-cols-1 gap-4">
                {pendingFeedback.map((swap) => (
                  <PendingFeedbackCard key={swap.swap_request_id} swap={swap} />
                ))}
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Feedback Form Dialog */}
      <Dialog open={showFeedbackForm} onOpenChange={setShowFeedbackForm}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              Give Feedback for {selectedSwap?.other_party_name}
            </DialogTitle>
          </DialogHeader>
          {selectedSwap && (
            <FeedbackForm
              swapRequestId={selectedSwap.swap_request_id}
              revieweeId={selectedSwap.other_party_id}
              revieweeName={selectedSwap.other_party_name}
              onSuccess={handleFeedbackSubmitted}
              onCancel={() => setShowFeedbackForm(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Feedback;