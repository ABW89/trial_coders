import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Dashboard from './components/Dashboard';
import ClimateDashboard from './components/ClimateDashboard';
import ChatInterface from './components/ChatInterface';
import { Activity, Globe } from 'lucide-react';

function App() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('realtime'); // realtime or climate

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get('http://localhost:8000/api/v1/data/history');
        setData(response.data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen">
      <nav className="border-b border-[var(--card-border)] bg-[var(--card)] backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <span className="font-bold text-xl text-white tracking-wider flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-blue-500 animate-pulse"></span>
                SmartCity AI Engine
              </span>
            </div>
            
            <div className="flex space-x-2 bg-slate-800/50 p-1 rounded-lg border border-slate-700">
              <button 
                onClick={() => setActiveTab('realtime')}
                className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'realtime' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-slate-700/50'}`}
              >
                <Activity size={16} /> Real-Time Analytics
              </button>
              <button 
                onClick={() => setActiveTab('climate')}
                className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'climate' ? 'bg-purple-600 text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-slate-700/50'}`}
              >
                <Globe size={16} /> Climate Analysis
              </button>
            </div>
          </div>
        </div>
      </nav>
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'realtime' ? (
          loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          ) : (
            <Dashboard data={data} />
          )
        ) : (
          <ClimateDashboard />
        )}
      </main>

      {/* Persistent AI Chat Copilot */}
      <ChatInterface cityContext={data.length > 0 ? data[0] : {}} />
    </div>
  );
}

export default App;
