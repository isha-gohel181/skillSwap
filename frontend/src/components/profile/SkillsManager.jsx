import React, { useState, useEffect } from 'react';
import { skillAPI } from '../../services/api';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Plus, X, Star, Target } from 'lucide-react';
import { toast } from 'sonner';

const SkillsManager = ({ skills, onUpdate }) => {
  const [allSkills, setAllSkills] = useState([]);
  const [showAddOffered, setShowAddOffered] = useState(false);
  const [showAddWanted, setShowAddWanted] = useState(false);

  useEffect(() => {
    fetchAllSkills();
  }, []);

  const fetchAllSkills = async () => {
    try {
      const response = await skillAPI.getAllSkills();
      setAllSkills(response.data.skills);
    } catch (error) {
      toast.error('Failed to load skills');
    }
  };

  const AddSkillDialog = ({ type, open, onOpenChange }) => {
    const [formData, setFormData] = useState({
      skill_id: '',
      proficiency_level: 'intermediate',
      urgency: 'medium',
      description: ''
    });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
      e.preventDefault();
      setLoading(true);

      try {
        if (type === 'offered') {
          await skillAPI.addSkillOffered({
            skill_id: formData.skill_id,
            proficiency_level: formData.proficiency_level,
            description: formData.description
          });
        } else {
          await skillAPI.addSkillWanted({
            skill_id: formData.skill_id,
            urgency: formData.urgency,
            description: formData.description
          });
        }
        
        onUpdate();
        onOpenChange(false);
        setFormData({
          skill_id: '',
          proficiency_level: 'intermediate',
          urgency: 'medium',
          description: ''
        });
      } catch (error) {
        toast.error(error.response?.data?.error || `Failed to add skill`);
      } finally {
        setLoading(false);
      }
    };

    // Filter out already added skills
    const existingSkillIds = type === 'offered' 
      ? skills.skills_offered.map(s => s.skill_id)
      : skills.skills_wanted.map(s => s.skill_id);
    
    const availableSkills = allSkills.filter(skill => 
      !existingSkillIds.includes(skill.id)
    );

    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              Add {type === 'offered' ? 'Skill You Offer' : 'Skill You Want'}
            </DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Skill</Label>
              <Select 
                value={formData.skill_id} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, skill_id: value }))}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a skill" />
                </SelectTrigger>
                <SelectContent>
                  {availableSkills.map((skill) => (
                    <SelectItem key={skill.id} value={skill.id.toString()}>
                      {skill.name} {skill.category && `(${skill.category})`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {type === 'offered' ? (
              <div className="space-y-2">
                <Label>Proficiency Level</Label>
                <Select 
                  value={formData.proficiency_level} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, proficiency_level: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <div className="space-y-2">
                <Label>Urgency</Label>
                <Select 
                  value={formData.urgency} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, urgency: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label>Description (Optional)</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder={type === 'offered' 
                  ? "Describe your experience with this skill..."
                  : "Describe what you want to learn about this skill..."
                }
                rows={3}
              />
            </div>

            <div className="flex space-x-2">
              <Button type="submit" disabled={loading || !formData.skill_id}>
                Add Skill
              </Button>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    );
  };

  const SkillCard = ({ skill, type }) => {
    const getProficiencyColor = (level) => {
      switch (level) {
        case 'beginner': return 'bg-green-100 text-green-800';
        case 'intermediate': return 'bg-yellow-100 text-yellow-800';
        case 'advanced': return 'bg-red-100 text-red-800';
        default: return 'bg-gray-100 text-gray-800';
      }
    };

    const getUrgencyColor = (urgency) => {
      switch (urgency) {
        case 'low': return 'bg-blue-100 text-blue-800';
        case 'medium': return 'bg-yellow-100 text-yellow-800';
        case 'high': return 'bg-red-100 text-red-800';
        default: return 'bg-gray-100 text-gray-800';
      }
    };

    return (
      <Card>
        <CardContent className="pt-4">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <h3 className="font-medium">{skill.skill_name}</h3>
              {skill.category && (
                <Badge variant="outline" className="text-xs">
                  {skill.category}
                </Badge>
              )}
              {type === 'offered' && skill.proficiency_level && (
                <Badge className={`text-xs ${getProficiencyColor(skill.proficiency_level)}`}>
                  {skill.proficiency_level}
                </Badge>
              )}
              {type === 'wanted' && skill.urgency && (
                <Badge className={`text-xs ${getUrgencyColor(skill.urgency)}`}>
                  {skill.urgency} priority
                </Badge>
              )}
              {skill.description && (
                <p className="text-sm text-gray-600">{skill.description}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="offered" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="offered">Skills I Offer</TabsTrigger>
          <TabsTrigger value="wanted">Skills I Want</TabsTrigger>
        </TabsList>
        
        <TabsContent value="offered" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium flex items-center">
              <Star className="w-5 h-5 mr-2 text-yellow-500" />
              Skills I Offer ({skills.skills_offered.length})
            </h3>
            <Button onClick={() => setShowAddOffered(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Skill
            </Button>
          </div>

          {skills.skills_offered.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <Star className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No skills offered yet
                  </h3>
                  <p className="text-gray-500 mb-4">
                    Add skills you can teach to start connecting with learners
                  </p>
                  <Button onClick={() => setShowAddOffered(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Skill
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {skills.skills_offered.map((skill) => (
                <SkillCard key={skill.id} skill={skill} type="offered" />
              ))}
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="wanted" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium flex items-center">
              <Target className="w-5 h-5 mr-2 text-blue-500" />
              Skills I Want ({skills.skills_wanted.length})
            </h3>
            <Button onClick={() => setShowAddWanted(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Skill
            </Button>
          </div>

          {skills.skills_wanted.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <Target className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No skills wanted yet
                  </h3>
                  <p className="text-gray-500 mb-4">
                    Add skills you want to learn to find potential teachers
                  </p>
                  <Button onClick={() => setShowAddWanted(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Want
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {skills.skills_wanted.map((skill) => (
                <SkillCard key={skill.id} skill={skill} type="wanted" />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Add Skill Dialogs */}
      <AddSkillDialog 
        type="offered" 
        open={showAddOffered} 
        onOpenChange={setShowAddOffered}
      />
      <AddSkillDialog 
        type="wanted" 
        open={showAddWanted} 
        onOpenChange={setShowAddWanted}
      />
    </div>
  );
};

export default SkillsManager;