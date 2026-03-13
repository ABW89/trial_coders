import React from 'react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Activity, Wind, Zap, AlertTriangle, ShieldCheck, MapPin, Bus, Droplets, ExternalLink } from 'lucide-react';
import ToggleableChartCard from './ToggleableChartCard';
import CityMapWidget from './CityMapWidget';

const DashboardCard = ({ title, value, subtitle, icon: Icon, trend, colorClass, outboundLink }) => (
  <div className="glass-panel rounded-xl p-6 transition-all duration-300 hover:transform hover:-translate-y-1 relative group">
    {outboundLink && (
      <a 
        href={outboundLink} 
        target="_blank" 
        rel="noopener noreferrer"
        className="absolute top-4 right-4 p-1.5 bg-slate-800/80 rounded-md text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity hover:text-blue-400 hover:bg-slate-700"
        title="View Official Open Data Source"
      >
        <ExternalLink size={14} />
      </a>
    )}
    <div className="flex justify-between items-start">
      <div>
        <p className="text-[var(--text-secondary)] text-sm font-medium mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-white tracking-tight">{value}</h3>
        {subtitle && <p className="text-xs text-[var(--text-secondary)] mt-2">{subtitle}</p>}
      </div>
      <div className={`p-3 rounded-lg ${colorClass}`}>
        <Icon size={24} />
      </div>
    </div>
  </div>
);

const Dashboard = ({ data }) => {
  // Process the history data if needed. It comes in reverse chronological order from API.
  const chartData = [...data].reverse().map(item => ({
    time: new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second:'2-digit' }),
    traffic: item.vehicle_count_per_hr || 0,
    speed: item.avg_speed_kmh || 0,
    energy: item.energy_usage_mw || 0,
    airQuality: item.air_quality_index || 0,
    transport: item.public_transport_ridership || 0,
    water: item.water_consumption_kl || 0,
    anomaly: item.is_anomaly
  }));

  const latestData = data[0] || {};
  const isTrafficAnomaly = latestData.is_anomaly;

  return (
    <div className="space-y-6">
      
      {/* Header Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="col-span-1 md:col-span-2 lg:col-span-2">
            <DashboardCard 
              title="Active Energy Load" 
              value={`${Math.round(latestData.energy_usage_mw || 0)} MW`}
              subtitle={`Predicted next hr: ${Math.round(latestData.predicted_energy_mw || 0)} MW`}
              icon={Zap} 
              colorClass="bg-yellow-500/20 text-yellow-400"
              outboundLink="https://npp.gov.in/"
            />
        </div>
        <DashboardCard 
          title="Transport Flow" 
          value={Math.round(latestData.public_transport_ridership || 0)}
          subtitle="Active Ridership"
          icon={Bus} 
          colorClass="bg-indigo-500/20 text-indigo-400"
          outboundLink="https://data.gov.in/catalog/road-transport-year-book"
        />
        <DashboardCard 
          title="Water Grid Load" 
          value={`${Math.round(latestData.water_consumption_kl || 0)} kL`}
          subtitle="Consumption flowrate"
          icon={Droplets} 
          colorClass="bg-cyan-500/20 text-cyan-400"
          outboundLink="https://jaljeevanmission.gov.in/"
        />
        <DashboardCard 
          title="Air Quality" 
          value={Math.round(latestData.air_quality_index || 0) || 'Good'}
          subtitle="PM2.5 / PM10"
          icon={Wind} 
          colorClass="bg-green-500/20 text-green-400"
        />
        <DashboardCard 
          title="Status" 
          value={isTrafficAnomaly ? 'Alert' : 'Optimal'}
          subtitle={isTrafficAnomaly ? `Sensor issues` : 'All nominal'}
          icon={isTrafficAnomaly ? AlertTriangle : ShieldCheck} 
          colorClass={isTrafficAnomaly ? "bg-red-500/20 text-red-500 animate-pulse" : "bg-emerald-500/20 text-emerald-500"}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart Area */}
        <div className="lg:col-span-2 space-y-6">
          <ToggleableChartCard 
            title="Real-time Traffic Volume"
            icon={Activity}
            data={chartData}
            columns={[
              { header: 'Time', accessor: 'time' },
              { header: 'Vehicles / hr', accessor: 'traffic' },
              { header: 'Avg Speed', render: (row) => (
                <span className={`px-2 py-0.5 rounded font-mono text-xs ${row.speed < 20 ? 'bg-red-500/20 text-red-500 border border-red-500/30' : row.speed < 40 ? 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'}`}>
                  {row.speed.toFixed(1)} km/h
                </span>
              )},
              { header: 'Anomaly Detected', render: (row) => row.anomaly ? <span className="text-red-400 font-bold">Yes</span> : <span className="text-emerald-400">No</span> }
            ]}
            heightClass="h-72"
          >
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorTraffic" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="time" stroke="#64748b" fontSize={12} tickMargin={10} />
                  <YAxis stroke="#64748b" fontSize={12} tickFormatter={(val) => `${val}`} />
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                    itemStyle={{ color: '#f8fafc' }}
                  />
                  <Area type="monotone" dataKey="traffic" stroke="#3b82f6" fillOpacity={1} fill="url(#colorTraffic)" />
                </AreaChart>
              </ResponsiveContainer>
          </ToggleableChartCard>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ToggleableChartCard 
                title="Public Transport Active Riders"
                icon={Bus}
                data={chartData}
                columns={[
                  { header: 'Time', accessor: 'time' },
                  { header: 'Active Riders', accessor: 'transport' }
                ]}
                heightClass="h-64"
              >
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorTransport" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="time" stroke="#64748b" fontSize={10} tickMargin={10} />
                      <YAxis stroke="#64748b" fontSize={10} domain={['dataMin - 1000', 'dataMax + 1000']} />
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                      <Tooltip contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.9)', border: 'none', borderRadius: '8px' }} />
                      <Area type="step" dataKey="transport" stroke="#6366f1" fillOpacity={1} fill="url(#colorTransport)" />
                    </AreaChart>
                  </ResponsiveContainer>
              </ToggleableChartCard>

              <ToggleableChartCard 
                title="City Water Grid"
                icon={Droplets}
                data={chartData}
                columns={[
                  { header: 'Time', accessor: 'time' },
                  { header: 'Flowrate (kL)', accessor: 'water' }
                ]}
                heightClass="h-64"
              >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <XAxis dataKey="time" stroke="#64748b" fontSize={10} tickMargin={10} />
                      <YAxis stroke="#64748b" fontSize={10} domain={['dataMin - 500', 'dataMax + 500']} />
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                      <Tooltip contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.9)', border: 'none', borderRadius: '8px' }} cursor={{fill: 'rgba(255,255,255,0.05)'}} />
                      <Bar dataKey="water" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
              </ToggleableChartCard>
          </div>

          <ToggleableChartCard 
            title="Grid Power Demand"
            icon={Zap}
            data={chartData}
            columns={[
              { header: 'Time', accessor: 'time' },
              { header: 'Megawatts (MW)', accessor: 'energy' }
            ]}
            heightClass="h-64"
          >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <XAxis dataKey="time" stroke="#64748b" fontSize={12} tickMargin={10} />
                  <YAxis stroke="#64748b" fontSize={12} domain={['dataMin - 100', 'dataMax + 100']} />
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                  />
                  <Line type="monotone" dataKey="energy" stroke="#eab308" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
          </ToggleableChartCard>
        </div>

        {/* Side Panel */}
        <div className="space-y-6">
          
          <div className="glass-panel rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4 text-white">AI Insights & Action Items</h3>
            <div className="space-y-4">
              {isTrafficAnomaly && (
                <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="text-red-500 flex-shrink-0 mt-0.5" size={20} />
                    <div>
                      <h4 className="font-medium text-red-500 mb-1">Critical Anomaly Flagged</h4>
                      <p className="text-sm text-red-100/80">
                        Isolation forest detected irregular traffic patterns at sensor {latestData.sensor_id}. Recommend immediate tactical response.
                      </p>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                <div className="flex items-start gap-3">
                  <Wind className="text-blue-400 flex-shrink-0 mt-0.5" size={20} />
                  <div>
                    <h4 className="font-medium text-blue-400 mb-1">Air Quality Analysis</h4>
                    <p className="text-sm text-blue-100/80">
                      Based on current traffic volume interpolations, PM2.5 levels expected to remain stable.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="text-green-400 flex-shrink-0 mt-0.5" size={20} />
                  <div>
                    <h4 className="font-medium text-green-400 mb-1">Grid Stability</h4>
                    <p className="text-sm text-green-100/80">
                      Smart distribution network is operating efficiently. No peak pricing periods anticipated.
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </div>
          
          <CityMapWidget />

        </div>
      </div>
    </div>
  );
};

export default Dashboard;
