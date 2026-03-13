import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, FeatureGroup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default Leaflet marker icons in React
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';
import { ShieldCheck, AlertTriangle } from 'lucide-react';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl,
  iconUrl,
  shadowUrl,
});

const CityMapWidget = () => {
  // Center of Nagpur (approximate for demo)
  const center = [21.1458, 79.0882];
  
  // Custom Map Markers with Mocked Regional Data
  const regions = [
    {
      id: 'r1',
      name: 'Central Business District (CBD)',
      pos: [21.1458, 79.0882],
      traffic: 'High Congestion',
      airQuality: 85,
      temp: 34.5,
      status: 'warning'
    },
    {
      id: 'r2',
      name: 'Industrial Zone East',
      pos: [21.1550, 79.1100],
      traffic: 'Moderate Flow',
      airQuality: 142,
      temp: 36.2,
      status: 'danger'
    },
    {
      id: 'r3',
      name: 'Residential Sector North',
      pos: [21.1700, 79.0800],
      traffic: 'Low Congestion',
      airQuality: 45,
      temp: 32.1,
      status: 'safe'
    },
    {
      id: 'r4',
      name: 'IT Park South',
      pos: [21.1150, 79.0500],
      traffic: 'Heavy Traffic',
      airQuality: 60,
      temp: 33.8,
      status: 'safe'
    }
  ];

  const getStatusColor = (status) => {
    switch(status) {
      case 'danger': return '#ef4444'; // red
      case 'warning': return '#f59e0b'; // amber
      case 'safe': return '#10b981'; // emerald
      default: return '#3b82f6'; // blue
    }
  };

  return (
    <div className="glass-panel border-blue-500/20 rounded-xl p-0 relative overflow-hidden h-full min-h-[400px] flex flex-col shadow-lg">
      {/* Map Header */}
      <div className="absolute top-0 inset-x-0 z-[1000] p-4 bg-gradient-to-b from-slate-900/90 to-transparent pointer-events-none">
        <h3 className="text-white font-bold text-lg drop-shadow-md flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
            Live Geospatial Grid
        </h3>
        <p className="text-blue-100/70 text-xs drop-shadow-md">Click markers for isolated telemetry</p>
      </div>

      {/* The Map itself */}
      <MapContainer 
        center={center} 
        zoom={12} 
        style={{ height: '100%', width: '100%', zIndex: 0, background: '#0f172a' }}
        zoomControl={false}
      >
        {/* Dark-themed tile layer - Stadia Alidade Smooth Dark (Free, No Auth required for local/demo) 
            Alternatively using CartoDB Dark Matter */}
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        />

        <FeatureGroup>
            {regions.map(region => (
                <React.Fragment key={region.id}>
                    {/* Visual radius circle */}
                    <Circle 
                        center={region.pos} 
                        pathOptions={{ 
                            color: getStatusColor(region.status), 
                            fillColor: getStatusColor(region.status),
                            fillOpacity: 0.1,
                            weight: 1
                        }} 
                        radius={1200} 
                    />
                    
                    {/* The Interactive Marker */}
                    <Marker position={region.pos}>
                        <Popup className="custom-popup">
                            <div className="bg-slate-800 text-white p-1 rounded-md min-w-[200px]">
                                <h4 className="font-bold text-sm border-b border-slate-700 pb-2 mb-2 flex items-center justify-between">
                                    {region.name}
                                    {region.status === 'danger' && <AlertTriangle size={14} className="text-red-400" />}
                                    {region.status === 'safe' && <ShieldCheck size={14} className="text-emerald-400" />}
                                </h4>
                                
                                <div className="space-y-2 text-xs">
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">Air Quality Index</span>
                                        <span className={`font-semibold ${region.airQuality > 100 ? 'text-red-400' : 'text-emerald-400'}`}>
                                            {region.airQuality}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">Local Temperature</span>
                                        <span className="font-semibold text-orange-400">{region.temp}°C</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">Traffic Status</span>
                                        <span className="font-semibold text-white">{region.traffic}</span>
                                    </div>
                                </div>
                            </div>
                        </Popup>
                    </Marker>
                </React.Fragment>
            ))}
        </FeatureGroup>
      </MapContainer>

    </div>
  );
};

export default CityMapWidget;
