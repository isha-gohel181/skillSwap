import React, { useState, useEffect } from 'react';
import { userAPI, skillAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '../components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Search, MapPin, Clock, MessageSquare, Star, Filter } from 'lucide-react';
import { toast } from 'sonner';
import SwapRequestForm from '../components/swap/SwapRequestForm';

const Browse = () => {
  const { isAuthenticated } = useAuth();
  const [users, setUsers] = useState([]);
  const [allSkills, setAllSkills] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    skill: '',
    location: '',
    page: 1,
    limit: 12
  });
  const [selectedUser, setSelectedUser] = useState(null);
  const [showSwapDialog, setShowSwapDialog] = useState(false);

  useEffect(() => {
    fetchAllSkills();
    searchUsers();
  }, []);

  useEffect(() => {
    searchUsers();
  }, [filters]);

  const fetchAllSkills = async () => {
    try {
      const response = await skillAPI.getAllSkills();
      setAllSkills(response.data.skills);
    } catch (error) {
      console.error('Failed to load skills');
    }
  };

  const searchUsers = async () => {
    setLoading(true);
    try {
      const response = await userAPI.searchUsers(filters);
      setUsers(response.data.users);
    } catch (error) {
      if (!isAuthenticated) {
        // For non-authenticated users, show sample data
        setUsers([]);
      } else {
        toast.error('Failed to search users');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 1 // Reset to first page when filters change
    }));
  };

  const handleSwapRequest = (user) => {
    if (!isAuthenticated) {
      toast.error('Please login to send swap requests');
      return;
    }
    setSelectedUser(user);
    setShowSwapDialog(true);
  };

  const UserCard = ({ user }) => {
    const skillsArray = typeof user.skills_offered === 'string' 
      ? user.skills_offered.split(',') 
      : user.skills_offered || [];

    return (
      <Card className="hover:shadow-lg transition-shadow">
        <CardContent className="pt-6">
          <div className="flex items-start space-x-4">
            <Avatar className="w-16 h-16">
              <AvatarImage
                src={user.profile_photo ? `http://localhost:3000/uploads/profiles/${user.profile_photo}` : ''}
                alt={user.name}
              />
              <AvatarFallback>
                {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 space-y-2">
              <h3 className="font-semibold text-lg">{user.name}</h3>
              
              {user.location && (
                <div className="flex items-center text-gray-600 text-sm">
                  <MapPin className="w-4 h-4 mr-1" />
                  {user.location}
                </div>
              )}
              
              {user.availability && (
                <div className="flex items-center text-gray-600 text-sm">
                  <Clock className="w-4 h-4 mr-1" />
                  {user.availability}
                </div>
              )}
              
              {skillsArray.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-700">Skills offered:</p>
                  <div className="flex flex-wrap gap-1">
                    {skillsArray.slice(0, 3).map((skill, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {skill.trim()}
                      </Badge>
                    ))}
                    {skillsArray.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{skillsArray.length - 3} more
                      </Badge>
                    )}
                  </div>
                </div>
              )}
              
              <div className="pt-2">
                <Button 
                  onClick={() => handleSwapRequest(user)}
                  className="w-full"
                  disabled={!isAuthenticated}
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  {isAuthenticated ? 'Request Swap' : 'Login to Request'}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (!isAuthenticated) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Discover Skill Exchange Opportunities
          </h2>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            Join our community to browse profiles, find people with skills you want to learn, 
            and connect with those who want to learn your skills.
          </p>
          <div className="space-x-4">
            <Button onClick={() => window.location.href = '/register'}>
              Join SkillSwap
            </Button>
            <Button variant="outline" onClick={() => window.location.href = '/login'}>
              Sign In
            </Button>
          </div>
        </div>

        {/* Sample Skills Grid */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-center">Popular Skills on SkillSwap</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
            {['JavaScript', 'Python', 'Design', 'Photography', 'Guitar', 'Cooking', 
              'Spanish', 'Marketing', 'Excel', 'Yoga', 'Writing', 'Public Speaking'].map((skill) => (
              <Badge key={skill} variant="outline" className="justify-center py-2">
                {skill}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Browse Skills</h1>
        <p className="text-gray-600">
          Find people who offer the skills you want to learn
        </p>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Search by skill</label>
                <Select 
                  value={filters.skill} 
                  onValueChange={(value) => handleFilterChange('skill', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a skill" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Skills</SelectItem>
                    {allSkills.map((skill) => (
                      <SelectItem key={skill.id} value={skill.name}>
                        {skill.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Location</label>
                <Input
                  placeholder="Enter location"
                  value={filters.location}
                  onChange={(e) => handleFilterChange('location', e.target.value)}
                />
              </div>
              
              <div className="flex items-end">
                <Button onClick={searchUsers} className="w-full">
                  <Search className="w-4 h-4 mr-2" />
                  Search
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : users.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <Search className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No users found
              </h3>
              <p className="text-gray-500">
                Try adjusting your search criteria or check back later
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-gray-600">
              Found {users.length} user{users.length !== 1 ? 's' : ''}
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {users.map((user) => (
              <UserCard key={user.id} user={user} />
            ))}
          </div>
        </div>
      )}

      {/* Swap Request Dialog */}
      {selectedUser && (
        <Dialog open={showSwapDialog} onOpenChange={setShowSwapDialog}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Request Skill Swap with {selectedUser.name}</DialogTitle>
            </DialogHeader>
            <SwapRequestForm 
              targetUser={selectedUser}
              onSuccess={() => {
                setShowSwapDialog(false);
                toast.success('Swap request sent successfully!');
              }}
              onCancel={() => setShowSwapDialog(false)}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default Browse;