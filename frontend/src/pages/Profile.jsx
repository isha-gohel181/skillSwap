import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { userAPI, skillAPI } from '../services/api';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Avatar, AvatarImage, AvatarFallback } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import EditProfile from '../components/profile/EditProfile';
import SkillsManager from '../components/profile/SkillsManager';
import { MapPin, Clock, Eye, EyeOff, Star } from 'lucide-react';
import { toast } from 'sonner';

const Profile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [skills, setSkills] = useState({ skills_offered: [], skills_wanted: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      const [profileResponse, skillsResponse] = await Promise.all([
        userAPI.getProfile(),
        skillAPI.getUserSkills()
      ]);
      
      setProfile(profileResponse.data.user);
      setSkills(skillsResponse.data);
    } catch (error) {
      toast.error('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = (updatedProfile) => {
    setProfile(updatedProfile);
    toast.success('Profile updated successfully');
  };

  const handleSkillsUpdate = () => {
    fetchProfileData();
    toast.success('Skills updated successfully');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Profile Header */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6">
            <Avatar className="w-24 h-24">
              <AvatarImage
                src={profile?.profile_photo ? `http://localhost:3000/uploads/profiles/${profile.profile_photo}` : ''}
                alt={profile?.name}
              />
              <AvatarFallback className="text-2xl">
                {profile?.name?.split(' ').map(n => n[0]).join('').toUpperCase()}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 space-y-2">
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl font-bold">{profile?.name}</h1>
                <div className="flex items-center text-sm text-gray-500">
                  {profile?.is_public ? (
                    <><Eye className="w-4 h-4 mr-1" /> Public</>
                  ) : (
                    <><EyeOff className="w-4 h-4 mr-1" /> Private</>
                  )}
                </div>
              </div>
              
              {profile?.location && (
                <div className="flex items-center text-gray-600">
                  <MapPin className="w-4 h-4 mr-1" />
                  {profile.location}
                </div>
              )}
              
              {profile?.availability && (
                <div className="flex items-center text-gray-600">
                  <Clock className="w-4 h-4 mr-1" />
                  {profile.availability}
                </div>
              )}
              
              <div className="flex items-center space-x-4 text-sm text-gray-500">
                <span>Member since {new Date(profile?.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Skills Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Star className="w-5 h-5 mr-2 text-yellow-500" />
              Skills I Offer ({skills.skills_offered.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {skills.skills_offered.slice(0, 6).map((skill) => (
                <Badge key={skill.id} variant="secondary">
                  {skill.skill_name}
                </Badge>
              ))}
              {skills.skills_offered.length > 6 && (
                <Badge variant="outline">+{skills.skills_offered.length - 6} more</Badge>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Star className="w-5 h-5 mr-2 text-blue-500" />
              Skills I Want ({skills.skills_wanted.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {skills.skills_wanted.slice(0, 6).map((skill) => (
                <Badge key={skill.id} variant="outline">
                  {skill.skill_name}
                </Badge>
              ))}
              {skills.skills_wanted.length > 6 && (
                <Badge variant="secondary">+{skills.skills_wanted.length - 6} more</Badge>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Profile Tabs */}
      <Tabs defaultValue="edit" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="edit">Edit Profile</TabsTrigger>
          <TabsTrigger value="skills">Manage Skills</TabsTrigger>
        </TabsList>
        
        <TabsContent value="edit" className="space-y-6">
          <EditProfile 
            profile={profile} 
            onUpdate={handleProfileUpdate}
          />
        </TabsContent>
        
        <TabsContent value="skills" className="space-y-6">
          <SkillsManager 
            skills={skills}
            onUpdate={handleSkillsUpdate}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Profile;