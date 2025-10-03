import React, { useState, useEffect } from 'react';
import { skillAPI, swapAPI } from '../../services/api';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar';
import { Loader2, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

const SwapRequestForm = ({ targetUser, onSuccess, onCancel }) => {
  const [mySkills, setMySkills] = useState([]);
  const [targetSkills, setTargetSkills] = useState([]);
  const [formData, setFormData] = useState({
    requester_skill_id: '',
    provider_skill_id: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [loadingSkills, setLoadingSkills] = useState(true);

  useEffect(() => {
    fetchSkillsData();
  }, [targetUser]);

  const fetchSkillsData = async () => {
    try {
      const [mySkillsResponse, targetSkillsResponse] = await Promise.all([
        skillAPI.getUserSkills(), // My skills
        skillAPI.getUserSkills(targetUser.id) // Target user's skills
      ]);
      
      setMySkills(mySkillsResponse.data.skills_offered || []);
      setTargetSkills(targetSkillsResponse.data.skills_offered || []);
    } catch (error) {
      toast.error('Failed to load skills data');
    } finally {
      setLoadingSkills(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.requester_skill_id || !formData.provider_skill_id) {
      toast.error('Please select skills for both parties');
      return;
    }

    setLoading(true);

    try {
      await swapAPI.createSwapRequest({
        provider_id: targetUser.id,
        requester_skill_id: parseInt(formData.requester_skill_id),
        provider_skill_id: parseInt(formData.provider_skill_id),
        message: formData.message
      });

      onSuccess();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to send swap request');
    } finally {
      setLoading(false);
    }
  };

  const getSelectedSkillName = (skillId, skillsList) => {
    const skill = skillsList.find(s => s.id === parseInt(skillId));
    return skill ? skill.skill_name : '';
  };

  if (loadingSkills) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* User Info */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex items-center space-x-4">
            <Avatar className="w-12 h-12">
              <AvatarImage
                src={targetUser.profile_photo ? `http://localhost:3000/uploads/profiles/${targetUser.profile_photo}` : ''}
                alt={targetUser.name}
              />
              <AvatarFallback>
                {targetUser.name.split(' ').map(n => n[0]).join('').toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-semibold">{targetUser.name}</h3>
              {targetUser.location && (
                <p className="text-sm text-gray-500">{targetUser.location}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Skill Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* My Skill */}
          <div className="space-y-3">
            <Label>I will teach:</Label>
            {mySkills.length === 0 ? (
              <Card>
                <CardContent className="pt-4">
                  <p className="text-sm text-gray-500 text-center">
                    You need to add skills you offer first
                  </p>
                </CardContent>
              </Card>
            ) : (
              <Select 
                value={formData.requester_skill_id} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, requester_skill_id: value }))}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a skill you offer" />
                </SelectTrigger>
                <SelectContent>
                  {mySkills.map((skill) => (
                    <SelectItem key={skill.id} value={skill.id.toString()}>
                      <div className="flex items-center space-x-2">
                        <span>{skill.skill_name}</span>
                        <Badge variant="outline" className="text-xs">
                          {skill.proficiency_level}
                        </Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {/* Target User's Skill */}
          <div className="space-y-3">
            <Label>I want to learn:</Label>
            {targetSkills.length === 0 ? (
              <Card>
                <CardContent className="pt-4">
                  <p className="text-sm text-gray-500 text-center">
                    This user hasn't added any skills yet
                  </p>
                </CardContent>
              </Card>
            ) : (
              <Select 
                value={formData.provider_skill_id} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, provider_skill_id: value }))}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a skill to learn" />
                </SelectTrigger>
                <SelectContent>
                  {targetSkills.map((skill) => (
                    <SelectItem key={skill.id} value={skill.id.toString()}>
                      <div className="flex items-center space-x-2">
                        <span>{skill.skill_name}</span>
                        <Badge variant="outline" className="text-xs">
                          {skill.proficiency_level}
                        </Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>

        {/* Swap Preview */}
        {formData.requester_skill_id && formData.provider_skill_id && (
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-4">
              <div className="flex items-center justify-center space-x-4 text-sm">
                <div className="text-center">
                  <p className="font-medium">You teach</p>
                  <Badge className="mt-1">
                    {getSelectedSkillName(formData.requester_skill_id, mySkills)}
                  </Badge>
                </div>
                <ArrowRight className="w-6 h-6 text-blue-600" />
                <div className="text-center">
                  <p className="font-medium">You learn</p>
                  <Badge variant="outline" className="mt-1">
                    {getSelectedSkillName(formData.provider_skill_id, targetSkills)}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Message */}
        <div className="space-y-2">
          <Label htmlFor="message">Message (Optional)</Label>
          <Textarea
            id="message"
            value={formData.message}
            onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
            placeholder="Introduce yourself and explain why you'd like to do this skill swap..."
            rows={4}
            maxLength={500}
          />
          <p className="text-xs text-gray-500">
            {formData.message.length}/500 characters
          </p>
        </div>

        {/* Actions */}
        <div className="flex space-x-3">
          <Button
            type="submit"
            disabled={loading || !formData.requester_skill_id || !formData.provider_skill_id}
            className="flex-1"
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Send Swap Request
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
};

export default SwapRequestForm;