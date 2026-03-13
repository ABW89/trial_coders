import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Thermometer, CloudRain, Wind, AlertTriangle, ArrowUp, ArrowDown, History, Image as ImageIcon, Globe, Activity, ShieldCheck, Map, AlertOctagon } from 'lucide-react';
import ToggleableChartCard from './ToggleableChartCard';

const IndicatorCard = ({ title, value, unit, change, changeType, icon: Icon, isPositiveGoo}) => {
  const isGood = isPositiveGoo ? change > 0 : change < 0;
  const colorClass = isGood ? 'text-green-400' : 'text-red-400';
  const bgClass = isGood ? 'bg-green-500/10' : 'bg-red-500/10';

  return (
    <div className="glass-panel rounded-xl p-5 border-l-4 border-l-blue-500">
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2 text-[var(--text-secondary)] font-medium text-sm">
          <Icon size={16} />
          {title}
        </div>
      </div>
      <div className="flex items-baseline gap-1 mt-2">
        <span className="text-2xl font-bold text-white tracking-tight">{value}</span>
        <span className="text-xs text-[var(--text-secondary)]">{unit}</span>
      </div>
      <div className={`mt-3 flex items-center gap-1 text-sm font-semibold px-2 py-1 rounded-md w-fit ${colorClass} ${bgClass}`}>
        {change > 0 ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
        {Math.abs(change)}{changeType} change since 2010
      </div>
    </div>
  );
};

const ClimateDashboard = () => {
  const [selectedCity, setSelectedCity] = useState("Nagpur");
  const [history, setHistory] = useState([]);
  const [indicators, setIndicators] = useState(null);
  const [aiForecast, setAiForecast] = useState(null);
  const [aiGeography, setAiGeography] = useState(null);
  const [aiUsageLimits, setAiUsageLimits] = useState(null);
  const [loading, setLoading] = useState(true);

  const CITIES = ["Nagpur", "Mumbai", "Delhi"];

  useEffect(() => {
    const fetchClimateData = async () => {
      setLoading(true);
      try {
        const [historyRes, indicatorsRes] = await Promise.all([
          axios.get(`http://localhost:8000/api/v1/climate/history?city_name=${selectedCity}`),
          axios.get(`http://localhost:8000/api/v1/climate/indicators?city_name=${selectedCity}`)
        ]);
        
        setHistory(historyRes.data);
        const currentIndicators = indicatorsRes.data;
        setIndicators(currentIndicators);

        // Fetch AI Features based on the new data
        if (historyRes.data.length > 0) {
           const latest = historyRes.data[historyRes.data.length - 1];
           
           const [forecastRes, geoRes, limitsRes] = await Promise.all([
             axios.post('http://localhost:8000/api/v1/analyze/city-forecast', {
                 city_name: selectedCity,
                 current_aqi: latest.avg_pm25,
                 avg_temp: latest.avg_temp_c
             }),
             axios.post('http://localhost:8000/api/v1/analyze/geography', {
                 city_name: selectedCity,
                 severity_score: currentIndicators.severity_score
             }),
             axios.post('http://localhost:8000/api/v1/analyze/usage-limits', {
                 city_name: selectedCity,
                 severity_score: currentIndicators.severity_score,
                 current_aqi: latest.avg_pm25,
                 current_temp: latest.avg_temp_c
             })
           ]);

           setAiForecast(forecastRes.data);
           setAiGeography(geoRes.data);
           setAiUsageLimits(limitsRes.data);
        }

      } catch (error) {
        console.error('Error fetching climate data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchClimateData();
  }, [selectedCity]);

  if (loading || !indicators) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  // Calculate severity rotation for the gauge (0-180deg)
  const severityDeg = (indicators.severity_score / 100) * 180;
  
  // Format history for charts
  const chartData = history.map(item => ({
    year: item.year,
    avgTemp: Math.round(item.avg_temp_c * 10) / 10,
    maxTemp: Math.round(item.max_temp_c * 10) / 10,
    rainfall: Math.round(item.annual_rainfall_mm),
    pm25: Math.round(item.avg_pm25)
  }));

  const latestStats = history[history.length - 1];

  return (
    <div className="space-y-6">
      
      {/* Header and City Selector */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-700/50 pb-4">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Globe className="text-blue-500" />
            Macro Climate Analytics
          </h2>
          
          <div className="flex items-center gap-2 bg-slate-800/80 p-2 rounded-lg border border-slate-700 w-full md:w-auto">
             <span className="text-sm text-slate-400 font-medium px-2">Analyze Region:</span>
             <select 
                value={selectedCity} 
                onChange={(e) => setSelectedCity(e.target.value)}
                className="bg-slate-900 text-white text-sm rounded-md border border-slate-600 px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[150px]"
             >
                {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
             </select>
          </div>
      </div>

      {/* Top Banner Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Severity Score Gauge */}
        <div className="glass-panel border-red-500/30 rounded-xl p-6 md:col-span-1 flex flex-col items-center relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4">
            <AlertTriangle className={indicators.severity_score > 60 ? "text-red-500" : "text-yellow-500"} size={24} />
          </div>
          <h3 className="text-[var(--text-secondary)] text-sm font-semibold uppercase tracking-wider mb-6">Climate Severity Score</h3>
          
          <div className="relative w-48 h-24 overflow-hidden mb-4">
            {/* Half Circle Background */}
            <div className="absolute top-0 left-0 w-48 h-48 border-[12px] border-slate-700 rounded-full"></div>
            {/* Color Gradient Track */}
            <div className="absolute top-0 left-0 w-48 h-48 border-[12px] border-transparent rounded-full" 
                 style={{ 
                   borderTopColor: '#3b82f6', borderRightColor: '#ef4444', 
                   transform: 'rotate(-45deg)', opacity: 0.8
                 }}>
            </div>
            {/* Needle */}
            <div className="absolute bottom-0 left-24 w-1 h-20 bg-white origin-bottom rounded-full transition-transform duration-1000"
                 style={{ transform: `rotate(${severityDeg - 90}deg)` }}>
                <div className="absolute -top-1 -left-1 w-3 h-3 bg-white rounded-full"></div>
            </div>
            {/* Center Pin */}
            <div className="absolute bottom-0 left-[90px] w-6 h-6 bg-slate-800 border-2 border-white rounded-full"></div>
          </div>
          
          <div className="text-center">
            <div className="text-4xl font-bold text-white mb-1">{indicators.severity_score} <span className="text-xl text-[var(--text-secondary)]">/ 100</span></div>
            <div className={`px-4 py-1 rounded-full text-sm font-bold mt-2 ${indicators.severity_score > 60 ? 'bg-red-500/20 text-red-500' : 'bg-yellow-500/20 text-yellow-500'}`}>
              {indicators.severity_label}
            </div>
          </div>
          <p className="text-xs text-[var(--text-secondary)] text-center mt-4">Calculated based on 17-year deviance in temp, PM2.5, and rainfall</p>
        </div>

        {/* 17 Years Historical Image / City Profile Placeholder */}
        <div className="glass-panel rounded-xl p-0 md:col-span-2 relative overflow-hidden group border border-slate-700 flex flex-col items-center justify-center min-h-[250px] bg-slate-800/80">
          
          {/* USER IMAGE PLACEHOLDER: The image will eventually cover this area */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 to-purple-900/20 z-0 flex items-center justify-center pointer-events-none opacity-50">
             <div className="border-2 border-dashed border-blue-500/30 rounded-lg p-6 flex flex-col items-center">
                 <ImageIcon className="text-blue-500/30 mb-2" size={32} />
                 <p className="text-xs font-mono text-blue-300/40">[{selectedCity.toUpperCase()}_ASSET_IMG]</p>
             </div>
          </div>
          
          {/* City Profile Overlay */}
          <div className="z-10 w-full h-full p-6 flex flex-col justify-end">
              <div className="bg-black/60 backdrop-blur-md p-4 rounded-xl border border-white/10 w-full max-w-sm">
                 <h3 className="text-2xl font-bold text-white mb-1">{selectedCity}</h3>
                 <div className="flex items-center gap-4 text-sm mt-3">
                    <div className="flex flex-col">
                      <span className="text-slate-400">Current Temp</span>
                      <span className="text-xl font-bold text-orange-400">{latestStats.avg_temp_c.toFixed(1)}°C</span>
                    </div>
                    <div className="flex flex-col border-l border-white/20 pl-4">
                      <span className="text-slate-400">Avg AQI</span>
                      <span className={`text-xl font-bold ${latestStats.avg_pm25 > 100 ? 'text-red-400' : 'text-yellow-400'}`}>{latestStats.avg_pm25.toFixed(0)}</span>
                    </div>
                 </div>
              </div>
          </div>

        </div>

      </div>

      {/* AI FORECAST SECTION */}
      {aiForecast && (
          <div className="glass-panel border-purple-500/30 rounded-xl p-6 relative overflow-hidden mt-6 bg-gradient-to-r from-slate-900 to-slate-800">
               {/* Decorative background glow */}
               <div className="absolute -top-24 -right-24 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl mix-blend-screen pointer-events-none"></div>
               
               <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-purple-500/20 rounded-lg shrink-0">
                    <Activity className="text-purple-400" size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white tracking-tight">AI Future Forecast</h3>
                    <p className="text-sm text-purple-300/70">Predictive Analytics Engine</p>
                  </div>
               </div>

               <p className="text-slate-300 text-sm leading-relaxed mb-6 border-l-2 border-purple-500/50 pl-4 py-1 italic">
                 "{aiForecast.ai_summary}"
               </p>

               <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 {aiForecast.forecast_timeline.map((pred, i) => (
                    <div key={i} className="bg-black/40 border border-white/5 rounded-lg p-4 flex flex-col">
                       <span className="text-purple-400 font-bold text-lg mb-2">Year {pred.year}</span>
                       <div className="flex justify-between items-end mt-auto">
                          <div>
                            <div className="text-xs text-slate-400">Proj. AQI</div>
                            <div className="text-xl font-semibold text-white">{pred.predicted_aqi}</div>
                          </div>
                          <div className="text-right">
                            <div className="text-xs text-slate-400">Proj. Temp</div>
                            <div className="text-xl font-semibold text-orange-400">+{pred.predicted_temp_c}°C</div>
                          </div>
                       </div>
                    </div>
                 ))}
               </div>
          </div>
      )}

      {/* GEOGRAPHY & MAPPING SECTION */}
      {aiGeography && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              
              {/* Danger Zones */}
              <div className="glass-panel border-red-500/30 rounded-xl p-6 relative overflow-hidden bg-slate-900/80">
                  <div className="flex items-center gap-2 mb-4">
                      <AlertOctagon className="text-red-500" size={20} />
                      <h3 className="text-lg font-bold text-red-100">AI Danger Zones</h3>
                  </div>
                  <ul className="space-y-3">
                      {aiGeography.danger_zones.map((zone, i) => (
                          <li key={i} className="flex flex-col bg-red-950/20 border border-red-500/20 p-3 rounded-md">
                              <span className="text-white font-medium">{zone.area}</span>
                              <span className="text-red-400 text-sm mt-1">{zone.risk}</span>
                          </li>
                      ))}
                  </ul>
                  {aiGeography.danger_zones.length === 0 && <p className="text-slate-400 text-sm italic">No extreme danger zones detected.</p>}
              </div>

              {/* Safe Zones */}
              <div className="glass-panel border-emerald-500/30 rounded-xl p-6 relative overflow-hidden bg-slate-900/80">
                  <div className="flex items-center gap-2 mb-4">
                      <ShieldCheck className="text-emerald-500" size={20} />
                      <h3 className="text-lg font-bold text-emerald-100">AI Safe Habitats</h3>
                  </div>
                  <ul className="space-y-3">
                      {aiGeography.safe_zones.map((zone, i) => (
                          <li key={i} className="flex flex-col bg-emerald-950/20 border border-emerald-500/20 p-3 rounded-md">
                              <span className="text-white font-medium">{zone.area}</span>
                              <span className="text-emerald-400 text-sm mt-1">{zone.reason}</span>
                          </li>
                      ))}
                  </ul>
              </div>

          </div>
      )}

      {/* AI USAGE LIMITS / GOVERNANCE */}
      {aiUsageLimits && (
          <div className={`glass-panel rounded-xl p-6 mt-6 border ${aiUsageLimits.enforcement_level === 'High' ? 'border-orange-500/50 bg-orange-950/10' : 'border-blue-500/30 bg-blue-950/10'}`}>
              <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                      <Map className={aiUsageLimits.enforcement_level === 'High' ? "text-orange-500" : "text-blue-500"} size={24} />
                      <div>
                          <h3 className="text-xl font-bold text-white tracking-tight">Dynamic City Usage Limits</h3>
                          <p className={`text-sm ${aiUsageLimits.enforcement_level === 'High' ? "text-orange-300" : "text-blue-300"}`}>AI Governance Recommendations</p>
                      </div>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${aiUsageLimits.enforcement_level === 'High' ? 'bg-orange-500 text-white' : 'bg-blue-500/20 text-blue-300'}`}>
                      Enforcement: {aiUsageLimits.enforcement_level}
                  </div>
              </div>
              
              <div className="space-y-2">
                  {aiUsageLimits.actionable_limits.map((action, i) => (
                      <div key={i} className="flex items-start gap-3 bg-black/40 p-4 rounded-lg border border-white/5">
                          <div className={`mt-1 px-2 py-0.5 rounded text-[10px] font-bold shrink-0 w-24 text-center
                              ${action.type === 'MANDATORY HALT' || action.type === 'CRITICAL GOVERNANCE' ? 'bg-red-500/20 text-red-500 border border-red-500/30' : 
                                action.type === 'WARNING' || action.type === 'RESTRICTION' ? 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/30' : 
                                action.type === 'PUBLIC ADVISORY' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 
                                'bg-green-500/20 text-green-500 border border-green-500/30'}`
                          }>
                              {action.type}
                          </div>
                          <div>
                              <div className="text-sm font-semibold text-white">{action.sector}</div>
                              <div className="text-sm text-slate-300 mt-1">{action.rule}</div>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      )}

      <h2 className="text-xl font-bold text-white mt-8 mb-4 flex items-center gap-2">

        <History className="text-blue-400" />
        Climate Change Indicators (2010 vs {indicators.current_year})
      </h2>

      {/* Indicators Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <IndicatorCard 
          title="Average Temperature" 
          value={latestStats.avg_temp_c.toFixed(1)} 
          unit="°C"
          change={indicators.changes.temperature_c} 
          changeType="°C" 
          icon={Thermometer} 
          isPositiveGoo={false}
        />
        <IndicatorCard 
          title="Annual Rainfall" 
          value={latestStats.annual_rainfall_mm.toFixed(0)} 
          unit="mm"
          change={indicators.changes.rainfall_pct} 
          changeType="%" 
          icon={CloudRain} 
          isPositiveGoo={true}
        />
        <IndicatorCard 
          title="PM2.5 (Air Pollution)" 
          value={latestStats.avg_pm25.toFixed(1)} 
          unit="µg/m³"
          change={indicators.changes.pm25_pct} 
          changeType="%" 
          icon={AlertTriangle} 
          isPositiveGoo={false}
        />
        <IndicatorCard 
          title="Extreme Heatwave Days" 
          value={latestStats.heatwave_days} 
          unit="Days"
          change={indicators.changes.heatwave_days} 
          changeType=" days" 
          icon={Thermometer} 
          isPositiveGoo={false}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        
        {/* Historical Temp Chart */}
        <ToggleableChartCard 
          title="17-Year Temperature Shift"
          icon={Thermometer}
          data={chartData}
          columns={[
            { header: 'Year', accessor: 'year' },
            { header: 'Avg Temp (°C)', accessor: 'avgTemp' },
            { header: 'Max Temp (°C)', accessor: 'maxTemp' }
          ]}
          heightClass="h-72"
        >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorMaxTemp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorAvgTemp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.5}/>
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="year" stroke="#64748b" fontSize={12} tickMargin={10} />
                <YAxis stroke="#64748b" fontSize={12} domain={['dataMin - 5', 'dataMax + 2']} />
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                />
                <Area type="monotone" dataKey="maxTemp" stroke="#ef4444" fillOpacity={1} fill="url(#colorMaxTemp)" name="Max Temp °C" />
                <Area type="monotone" dataKey="avgTemp" stroke="#f97316" fillOpacity={1} fill="url(#colorAvgTemp)" name="Avg Temp °C" />
              </AreaChart>
            </ResponsiveContainer>
        </ToggleableChartCard>

        {/* Historical Rainfall Drop */}
        <ToggleableChartCard 
          title="Annual Rainfall Trends"
          icon={CloudRain}
          data={chartData}
          columns={[
            { header: 'Year', accessor: 'year' },
            { header: 'Rainfall (mm)', accessor: 'rainfall' }
          ]}
          heightClass="h-72"
        >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="year" stroke="#64748b" fontSize={12} tickMargin={10} />
                <YAxis stroke="#64748b" fontSize={12} />
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                  cursor={{fill: 'rgba(255,255,255,0.05)'}}
                />
                <Bar dataKey="rainfall" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Rainfall (mm)" />
              </BarChart>
            </ResponsiveContainer>
        </ToggleableChartCard>

      </div>
    </div>
  );
};

export default ClimateDashboard;
