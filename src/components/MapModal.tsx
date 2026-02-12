import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import axios from 'axios';
import { Search, MapPin, Navigation, X } from 'lucide-react';
import { useToast } from '@/context';


import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface MapModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (location: { lat: number; lng: number, address?: string }) => void;
  title?: string;
  closeOnConfirm?: boolean;
}


const LocationMarker = ({ position, setPosition }: { position: L.LatLng | null, setPosition: (pos: L.LatLng) => void }) => {
  const map = useMap();
  
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });

  useEffect(() => {
    if (position) {
      map.flyTo(position, map.getZoom());
    }
  }, [position, map]);

  return position === null ? null : (
    <Marker position={position}></Marker>
  );
};


const MapUpdater = ({ center }: { center: [number, number] }) => {
    const map = useMap();
    useEffect(() => {
        map.setView(center, 16);
    }, [center, map]);
    return null;
}


const MapModal: React.FC<MapModalProps> = ({ isOpen, onClose, onConfirm, title = "Select Location", closeOnConfirm = true }) => {
  const toast = useToast();
  const [position, setPosition] = useState<L.LatLng | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const [mapCenter, setMapCenter] = useState<[number, number]>([40.7128, -74.006]);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!isOpen) return;
    
    setPosition(null); 
    setSearchQuery('');
  }, [isOpen, title]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    try {
      const response = await axios.get(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`
      );

      if (response.data && response.data.length > 0) {
        const { lat, lon } = response.data[0];
        const newPos = new L.LatLng(parseFloat(lat), parseFloat(lon));
        setPosition(newPos);
        setMapCenter([parseFloat(lat), parseFloat(lon)]);
      } else {
        toast.warning('No location found', 'Try a different search term');
      }
    } catch {
      toast.error('Failed to search location', 'Please try again');
    }
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation not supported', 'Your browser does not support geolocation');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const newPos = new L.LatLng(latitude, longitude);
        setPosition(newPos);
        setMapCenter([latitude, longitude]);
        setIsLocating(false);
      },
      () => {
        setIsLocating(false);
        toast.error('Location access denied', 'Please enable location access');
      },
      { enableHighAccuracy: true }
    );
  };

  const handleConfirm = () => {
    if (position) {
      onConfirm({ lat: position.lat, lng: position.lng });
      if (closeOnConfirm) onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col h-[600px] max-h-[90vh]">

        <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex flex-col gap-4 bg-primary text-white">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold">{title}</h3>
            <button onClick={onClose} className="text-white/80 hover:text-white transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-grow flex gap-2 relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Search for an address..."
                className="flex-grow px-4 py-2 pl-10 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-accent"
              />
              <Search className="absolute left-3 top-2.5 w-5 h-5 text-slate-400" />
              <button
                onClick={handleSearch}
                className="bg-accent text-slate-900 px-4 py-2 rounded-lg font-bold hover:bg-accent/90 transition-colors"
              >
                Search
              </button>
            </div>

            <button
              onClick={getCurrentLocation}
              disabled={isLocating}
              className="flex items-center justify-center gap-2 bg-white/10 border border-white/30 text-white px-4 py-2 rounded-lg hover:bg-white/20 transition-colors disabled:opacity-50 whitespace-nowrap"
            >
             {isLocating ? (
                 <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
             ) : (
                 <Navigation className="w-5 h-5" />
             )}
              <span className="hidden sm:inline">{isLocating ? 'Locating...' : 'Use My Location'}</span>
            </button>
          </div>
        </div>


        <div className="flex-grow relative w-full h-full">
            <MapContainer 
                center={mapCenter} 
                zoom={13} 
                scrollWheelZoom={true} 
                style={{ height: '100%', width: '100%' }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <LocationMarker position={position} setPosition={setPosition} />
                <MapUpdater center={mapCenter} />
            </MapContainer>
        </div>


        <div className="p-4 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900">
          <div className="text-sm text-slate-600 dark:text-slate-400">
            {position ? (
              <span className="flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                Selected: {position.lat.toFixed(4)}, {position.lng.toFixed(4)}
              </span>
            ) : (
              <span>Click on the map to select a location</span>
            )}
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              disabled={!position}
              className="px-6 py-2 rounded-lg bg-primary text-white hover:bg-primary/90 transition-colors font-bold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Confirm Location
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapModal;
