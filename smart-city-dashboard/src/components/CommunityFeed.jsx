import React, { useState, useEffect } from 'react';
import { MessageSquare, ThumbsUp, AlertCircle, Clock, Send, MapPin, Search } from 'lucide-react';

const MOCK_INITIAL_POSTS = [
  {
    id: 1,
    author: '@rahul_n',
    category: 'Infrastructure',
    issue: 'Massive pothole on Wardha Road near the metro station. Causing massive traffic backup!',
    severity: 'High',
    upvotes: 142,
    timestamp: '10m ago',
    location: 'Wardha Road'
  },
  {
    id: 2,
    author: '@priya_sharma',
    category: 'Pollution',
    issue: 'The air quality in Industrial Zone East is unbearable today. We need immediate action.',
    severity: 'Critical',
    upvotes: 89,
    timestamp: '1h ago',
    location: 'Industrial East'
  },
  {
    id: 3,
    author: '@amit_kumar99',
    category: 'Water Utility',
    issue: 'Water pressure has been completely dead in Sector 4 for the last 3 hours.',
    severity: 'High',
    upvotes: 56,
    timestamp: '2h ago',
    location: 'Sector 4'
  },
  {
    id: 4,
    author: '@sneha_datta',
    category: 'Traffic',
    issue: 'Traffic lights are completely out of sync at 10th Avenue intersection. Gridlock.',
    severity: 'Medium',
    upvotes: 34,
    timestamp: '4h ago',
    location: '10th Avenue'
  }
];

const AUTO_GENERATED_COMPLAINTS = [
  { author: '@citizen_x', category: 'Public Transport', issue: 'Bus route 42 is delayed by over 40 minutes again.', severity: 'Medium', location: 'Transit Hub' },
  { author: '@local_voice', category: 'Infrastructure', issue: 'Street lights are out on Main Street, very dangerous for pedestrians.', severity: 'High', location: 'Main Street' },
  { author: '@green_earth', category: 'Pollution', issue: 'Illegal dumping spotted near the river bank!', severity: 'Critical', location: 'River Bank' },
  { author: '@daily_commuter', category: 'Traffic', issue: 'Avoid Highway 9, major accident blocking two lanes.', severity: 'Critical', location: 'Highway 9' }
];

const CommunityFeed = () => {
  const [posts, setPosts] = useState(MOCK_INITIAL_POSTS);
  const [newIssue, setNewIssue] = useState('');
  const [newCategory, setNewCategory] = useState('Infrastructure');
  const [newLocation, setNewLocation] = useState('');

  // Auto-generate a new post every 30 seconds to simulate a live active city
  useEffect(() => {
    const timer = setInterval(() => {
      const randomComplaint = AUTO_GENERATED_COMPLAINTS[Math.floor(Math.random() * AUTO_GENERATED_COMPLAINTS.length)];
      const newPost = {
        id: Date.now(),
        author: randomComplaint.author,
        category: randomComplaint.category,
        issue: randomComplaint.issue,
        severity: randomComplaint.severity,
        upvotes: Math.floor(Math.random() * 10),
        timestamp: 'Just now',
        location: randomComplaint.location,
        isNew: true
      };
      
      setPosts(prevPosts => [newPost, ...prevPosts].slice(0, 20)); // Keep max 20 posts
    }, 30000);

    return () => clearInterval(timer);
  }, []);

  const handleUpvote = (id) => {
    setPosts(posts.map(post => {
      if (post.id === id) {
        return { ...post, upvotes: post.upvotes + 1, hasVoted: true };
      }
      return post;
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newIssue.trim()) return;

    const newPost = {
      id: Date.now(),
      author: '@you',
      category: newCategory,
      issue: newIssue,
      severity: 'Medium',
      upvotes: 1,
      hasVoted: true,
      timestamp: 'Just now',
      location: newLocation || 'Unknown'
    };

    setPosts([newPost, ...posts]);
    setNewIssue('');
    setNewLocation('');
  };

  const getSeverityColor = (severity) => {
    switch (severity.toLowerCase()) {
      case 'critical': return 'bg-red-500/20 text-red-500 border-red-500/30';
      case 'high': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'medium': return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30';
      default: return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <MessageSquare className="text-blue-500" />
            Citizen Inconvenience Feed
          </h2>
          <p className="text-[var(--text-secondary)] text-sm">Real-time crowdsourced infrastructure reporting and sentiment tracking.</p>
        </div>
        
        {/* Mock Stats */}
        <div className="flex gap-4">
            <div className="glass-panel px-4 py-2 rounded-lg text-center">
                <p className="text-xs text-[var(--text-secondary)]">Active Reports</p>
                <p className="text-xl font-bold text-white">1,204</p>
            </div>
            <div className="glass-panel px-4 py-2 rounded-lg text-center">
                <p className="text-xs text-[var(--text-secondary)]">Resolved (24h)</p>
                <p className="text-xl font-bold text-emerald-400">856</p>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Report Issue Form */}
        <div className="lg:col-span-1 space-y-6">
            <div className="glass-panel rounded-xl p-6 sticky top-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <AlertCircle size={20} className="text-blue-400" />
                    Report an Issue
                </h3>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Issue Category</label>
                        <select 
                            value={newCategory}
                            onChange={(e) => setNewCategory(e.target.value)}
                            className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
                        >
                            <option value="Infrastructure">Infrastructure (Potholes, Lights)</option>
                            <option value="Pollution">Pollution (Air, Noise, Waste)</option>
                            <option value="Traffic">Traffic & Transport</option>
                            <option value="Water Utility">Water & Sanitation</option>
                            <option value="Power Grid">Electricity & Power</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Location / Zone</label>
                        <div className="relative">
                            <MapPin size={16} className="absolute left-3 top-2.5 text-slate-500" />
                            <input 
                                type="text" 
                                value={newLocation}
                                onChange={(e) => setNewLocation(e.target.value)}
                                placeholder="e.g., 4th Street Intersection"
                                className="w-full bg-slate-900/50 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Description</label>
                        <textarea 
                            value={newIssue}
                            onChange={(e) => setNewIssue(e.target.value)}
                            placeholder="Describe the exact inconvenience you are facing..."
                            rows="4"
                            className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors resize-none"
                            required
                        ></textarea>
                    </div>

                    <button 
                        type="submit"
                        disabled={!newIssue.trim()}
                        className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg px-4 py-2 text-sm font-medium transition-colors flex items-center justify-center gap-2"
                    >
                        <Send size={16} />
                        Submit Report
                    </button>
                    <p className="text-center text-xs text-slate-500 mt-2">
                        Reports are analyzed by the AI Engine to adjust City Systems automatically.
                    </p>
                </form>
            </div>
        </div>

        {/* Right Column: The Scrolling Feed */}
        <div className="lg:col-span-2 space-y-4">
            
            {/* Feed Filters */}
            <div className="glass-panel p-3 rounded-xl flex items-center justify-between">
                <div className="flex gap-2 isolate">
                    <button className="px-3 py-1.5 rounded-lg text-sm font-medium bg-blue-600 text-white">Trending</button>
                    <button className="px-3 py-1.5 rounded-lg text-sm font-medium text-[var(--text-secondary)] hover:text-white hover:bg-slate-800 transition-colors">Most Recent</button>
                    <button className="px-3 py-1.5 rounded-lg text-sm font-medium text-[var(--text-secondary)] hover:text-white hover:bg-slate-800 transition-colors">By Severity</button>
                </div>
                <div className="relative hidden md:block">
                    <Search size={16} className="absolute left-3 top-2 text-slate-500" />
                    <input 
                        type="text" 
                        placeholder="Search reports..."
                        className="bg-slate-900/50 border border-slate-700 rounded-lg pl-9 pr-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors w-48"
                    />
                </div>
            </div>

            {/* The Timeline */}
            <div className="space-y-4">
                {posts.map((post) => (
                    <div 
                        key={post.id} 
                        className={`glass-panel rounded-xl p-5 transition-all duration-500 ${post.isNew ? 'animate-fade-in border-blue-500/50' : 'hover:border-slate-600'}`}
                    >
                        {/* Post Header */}
                        <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center font-bold text-slate-400 border border-slate-700">
                                    {post.author.charAt(1).toUpperCase()}
                                </div>
                                <div>
                                    <p className="font-medium text-white text-sm">{post.author}</p>
                                    <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                                        <Clock size={12} />
                                        <span>{post.timestamp}</span>
                                        <span>•</span>
                                        <span className="flex items-center gap-1"><MapPin size={12}/> {post.location}</span>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="flex flex-col items-end gap-2">
                                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border ${getSeverityColor(post.severity)}`}>
                                    {post.severity} Priority
                                </span>
                                <span className="text-xs text-slate-400 bg-slate-800 px-2 py-0.5 rounded">{post.category}</span>
                            </div>
                        </div>

                        {/* Post Body */}
                        <p className="text-slate-200 text-sm mb-4 leading-relaxed">
                            {post.issue}
                        </p>

                        {/* Actions */}
                        <div className="flex items-center justify-between pt-3 border-t border-slate-800/50">
                            <button 
                                onClick={() => handleUpvote(post.id)}
                                disabled={post.hasVoted}
                                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                                    post.hasVoted 
                                        ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' 
                                        : 'bg-slate-800/50 text-slate-300 hover:bg-slate-700 border border-transparent'
                                }`}
                            >
                                <ThumbsUp size={16} className={post.hasVoted ? "fill-blue-400" : ""} />
                                <span>{post.upvotes} Relevance Votes</span>
                            </button>

                            <button className="text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors">
                                View Official Response &rarr;
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            
            {posts.length > 0 && (
                <div className="pt-4 pb-8 flex justify-center">
                    <button className="px-6 py-2 rounded-lg text-sm font-medium text-slate-400 bg-slate-800/50 hover:bg-slate-800 hover:text-white transition-colors">
                        Load More Reports...
                    </button>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default CommunityFeed;
