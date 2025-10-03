import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { Users, Search, MessageSquare, Star, ArrowRight } from 'lucide-react';

const Home = () => {
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: Users,
      title: 'Share Your Skills',
      description: 'List the skills you can teach and the ones you want to learn.',
    },
    {
      icon: Search,
      title: 'Discover People',
      description: 'Find others who have the skills you need and want to learn yours.',
    },
    {
      icon: MessageSquare,
      title: 'Make Connections',
      description: 'Send swap requests and start meaningful skill exchanges.',
    },
    {
      icon: Star,
      title: 'Build Reputation',
      description: 'Give and receive feedback to build your skill-sharing reputation.',
    },
  ];

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900">
            Exchange Skills,
            <span className="text-blue-600 block">Build Community</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Connect with people who want to learn what you know and teach what you want to learn.
            The perfect platform for skill swapping.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {isAuthenticated ? (
            <>
              <Button size="lg" asChild>
                <Link to="/browse">
                  Browse Skills <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/profile">
                  My Profile
                </Link>
              </Button>
            </>
          ) : (
            <>
              <Button size="lg" asChild>
                <Link to="/register">
                  Get Started <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/login">
                  Sign In
                </Link>
              </Button>
            </>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="space-y-8">
        <div className="text-center space-y-4">
          <h2 className="text-3xl font-bold text-gray-900">How It Works</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Start your skill-sharing journey in just a few simple steps
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="text-center">
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-6 h-6 text-blue-600" />
                </div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-center">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-blue-600 text-white rounded-lg p-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div>
            <div className="text-3xl font-bold">1000+</div>
            <div className="text-blue-100">Active Users</div>
          </div>
          <div>
            <div className="text-3xl font-bold">500+</div>
            <div className="text-blue-100">Skills Shared</div>
          </div>
          <div>
            <div className="text-3xl font-bold">2000+</div>
            <div className="text-blue-100">Successful Swaps</div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!isAuthenticated && (
        <section className="text-center space-y-6 bg-gray-50 rounded-lg p-8">
          <h2 className="text-3xl font-bold text-gray-900">Ready to Start?</h2>
          <p className="text-gray-600 max-w-xl mx-auto">
            Join thousands of learners and teachers in our growing community.
            Your next skill is just a swap away.
          </p>
          <Button size="lg" asChild>
            <Link to="/register">
              Join SkillSwap Today
            </Link>
          </Button>
        </section>
      )}
    </div>
  );
};

export default Home;