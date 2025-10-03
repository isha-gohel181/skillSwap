import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { CheckCircle, XCircle, Clock, User, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

const SkillModeration = () => {
  const [pendingSkills, setPendingSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);

  useEffect(() => {
    fetchPendingSkills();
  }, []);

  const fetchPendingSkills = async () => {
    setLoading(true);
    try {
      const response = await adminAPI.getPendingSkills();
      setPendingSkills(response.data.pending_skills);
    } catch (error) {
      toast.error('Failed to load pending skills');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveSkill = async (skillId, approved) => {
    try {
      await adminAPI.approveSkill(skillId, approved);
      toast.success(`Skill ${approved ? 'approved' : 'rejected'} successfully`);
      fetchPendingSkills();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update skill status');
    }
  };

  const openDetailDialog = (skill) => {
    setSelectedSkill(skill);
    setShowDetailDialog(true);
  };

  const SkillCard = ({ skill }) => (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="pt-6">
        <div className="space-y-4">
          {/* User Info */}
          <div className="flex items-center space-x-3">
            <Avatar className="w-10 h-10">
              <AvatarFallback>
                {skill.user_name.split(' ').map(n => n[0]).join('').toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-medium">{skill.user_name}</h3>
              <p className="text-sm text-gray-500">{skill.user_email}</p>
            </div>
          </div>

          {/* Skill Info */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-lg">{skill.skill_name}</h4>
              {skill.category && (
                <Badge variant="outline">{skill.category}</Badge>
              )}
            </div>
            
            {skill.description && (
              <p className="text-sm text-gray-600 line-clamp-3">{skill.description}</p>
            )}
            
            <div className="flex items-center text-sm text-gray-500">
              <Clock className="w-4 h-4 mr-1" />
              Submitted {new Date(skill.created_at).toLocaleDateString()}
            </div>
          </div>

          {/* Actions */}
          <div className="flex space-x-2">
            <Button
              size="sm"
              onClick={() => handleApproveSkill(skill.id, true)}
              className="flex-1"
            >
              <CheckCircle className="w-4 h-4 mr-1" />
              Approve
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => openDetailDialog(skill)}
            >
              View Details
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => handleApproveSkill(skill.id, false)}
            >
              <XCircle className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Skill Moderation</h2>
          <p className="text-gray-600">Review and approve user-submitted skills</p>
        </div>
        <Badge variant="outline" className="px-3 py-1">
          {pendingSkills.length} pending
        </Badge>
      </div>

      {/* Pending Skills */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : pendingSkills.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                All caught up!
              </h3>
              <p className="text-gray-500">
                No skills pending approval at the moment
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pendingSkills.map((skill) => (
            <SkillCard key={skill.id} skill={skill} />
          ))}
        </div>
      )}

      {/* Skill Detail Dialog */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Skill Details</DialogTitle>
          </DialogHeader>
          
          {selectedSkill && (
            <div className="space-y-6">
              {/* User Information */}
              <div className="space-y-3">
                <h4 className="font-medium flex items-center">
                  <User className="w-4 h-4 mr-2" />
                  User Information
                </h4>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center space-x-3">
                    <Avatar className="w-12 h-12">
                      <AvatarFallback>
                        {selectedSkill.user_name.split(' ').map(n => n[0]).join('').toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{selectedSkill.user_name}</p>
                      <p className="text-sm text-gray-500">{selectedSkill.user_email}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Skill Information */}
              <div className="space-y-3">
                <h4 className="font-medium">Skill Information</h4>
                <div className="space-y-3">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Skill Name</Label>
                    <p className="font-medium">{selectedSkill.skill_name}</p>
                  </div>
                  
                  {selectedSkill.category && (
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Category</Label>
                      <p>{selectedSkill.category}</p>
                    </div>
                  )}
                  
                  {selectedSkill.description && (
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Description</Label>
                      <p className="text-sm bg-gray-50 rounded p-3">{selectedSkill.description}</p>
                    </div>
                  )}
                  
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Submitted</Label>
                    <p className="text-sm">{new Date(selectedSkill.created_at).toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex space-x-3">
                <Button
                  onClick={() => {
                    handleApproveSkill(selectedSkill.id, true);
                    setShowDetailDialog(false);
                  }}
                  className="flex-1"
                >
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Approve
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    handleApproveSkill(selectedSkill.id, false);
                    setShowDetailDialog(false);
                  }}
                  className="flex-1"
                >
                  <XCircle className="w-4 h-4 mr-1" />
                  Reject
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SkillModeration;