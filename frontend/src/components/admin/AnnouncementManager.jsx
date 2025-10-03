import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Switch } from '../ui/switch';
import { 
  Megaphone, 
  Plus, 
  Calendar, 
  Eye, 
  EyeOff, 
  Edit, 
  AlertCircle,
  CheckCircle,
  Settings
} from 'lucide-react';
import { toast } from 'sonner';

const AnnouncementManager = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    message_type: 'announcement'
  });

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const response = await adminAPI.getAnnouncements({ active_only: 'false' });
      setAnnouncements(response.data.announcements);
    } catch (error) {
      toast.error('Failed to load announcements');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.message.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      await adminAPI.createAnnouncement(formData);
      toast.success('Announcement created successfully');
      setShowCreateDialog(false);
      setFormData({ title: '', message: '', message_type: 'announcement' });
      fetchAnnouncements();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create announcement');
    }
  };

  const handleToggleAnnouncement = async (id, isActive) => {
    try {
      await adminAPI.toggleAnnouncement(id, { is_active: !isActive });
      toast.success(`Announcement ${!isActive ? 'activated' : 'deactivated'} successfully`);
      fetchAnnouncements();
    } catch (error) {
      toast.error('Failed to update announcement status');
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'announcement': return 'bg-blue-100 text-blue-800';
      case 'maintenance': return 'bg-orange-100 text-orange-800';
      case 'update': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'announcement': return Megaphone;
      case 'maintenance': return Settings;
      case 'update': return CheckCircle;
      default: return AlertCircle;
    }
  };

  const AnnouncementCard = ({ announcement }) => {
    const TypeIcon = getTypeIcon(announcement.message_type);
    
    return (
      <Card className={`${announcement.is_active ? 'border-green-200' : 'border-gray-200'}`}>
        <CardContent className="pt-6">
          <div className="space-y-4">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <TypeIcon className="w-5 h-5 text-gray-500" />
                  <h3 className="font-semibold">{announcement.title}</h3>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className={getTypeColor(announcement.message_type)}>
                    {announcement.message_type.charAt(0).toUpperCase() + announcement.message_type.slice(1)}
                  </Badge>
                  <Badge variant={announcement.is_active ? 'default' : 'secondary'}>
                    {announcement.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleToggleAnnouncement(announcement.id, announcement.is_active)}
                >
                  {announcement.is_active ? (
                    <><EyeOff className="w-4 h-4 mr-1" /> Deactivate</>
                  ) : (
                    <><Eye className="w-4 h-4 mr-1" /> Activate</>
                  )}
                </Button>
              </div>
            </div>

            {/* Message */}
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-sm whitespace-pre-wrap">{announcement.message}</p>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between text-sm text-gray-500">
              <div className="flex items-center">
                <Calendar className="w-4 h-4 mr-1" />
                Created {new Date(announcement.created_at).toLocaleDateString()}
              </div>
              <div>
                By {announcement.admin_name}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Announcement Manager</h2>
          <p className="text-gray-600">Create and manage platform-wide announcements</p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Announcement
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Create New Announcement</DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleCreateAnnouncement} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter announcement title..."
                  required
                  maxLength={200}
                />
                <p className="text-xs text-gray-500">{formData.title.length}/200 characters</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="message_type">Type</Label>
                <Select 
                  value={formData.message_type} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, message_type: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="announcement">
                      <div className="flex items-center space-x-2">
                        <Megaphone className="w-4 h-4" />
                        <span>Announcement</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="maintenance">
                      <div className="flex items-center space-x-2">
                        <Settings className="w-4 h-4" />
                        <span>Maintenance</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="update">
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4" />
                        <span>Update</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Message *</Label>
                <Textarea
                  id="message"
                  value={formData.message}
                  onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                  placeholder="Enter your announcement message..."
                  rows={6}
                  required
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start space-x-2">
                  <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div className="text-sm text-blue-800">
                    <p className="font-medium">Announcement Guidelines:</p>
                    <ul className="mt-1 list-disc list-inside space-y-1">
                      <li>Keep messages clear and concise</li>
                      <li>Use appropriate type for your message</li>
                      <li>Announcements will be visible to all users</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="flex space-x-2">
                <Button type="submit" className="flex-1">
                  Create Announcement
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowCreateDialog(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-blue-100 rounded">
                <Megaphone className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{announcements.length}</p>
                <p className="text-sm text-gray-500">Total</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-green-100 rounded">
                <Eye className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {announcements.filter(a => a.is_active).length}
                </p>
                <p className="text-sm text-gray-500">Active</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-orange-100 rounded">
                <Settings className="w-4 h-4 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {announcements.filter(a => a.message_type === 'maintenance').length}
                </p>
                <p className="text-sm text-gray-500">Maintenance</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-green-100 rounded">
                <CheckCircle className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {announcements.filter(a => a.message_type === 'update').length}
                </p>
                <p className="text-sm text-gray-500">Updates</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Announcements List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : announcements.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <Megaphone className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No announcements yet
              </h3>
              <p className="text-gray-500 mb-4">
                Create your first announcement to communicate with users
              </p>
              <Button onClick={() => setShowCreateDialog(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create Announcement
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {announcements.map((announcement) => (
            <AnnouncementCard key={announcement.id} announcement={announcement} />
          ))}
        </div>
      )}
    </div>
  );
};

export default AnnouncementManager;