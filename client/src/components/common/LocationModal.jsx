import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { X, Search, MapPin, Navigation } from 'lucide-react';

// Fix Leaflet marker icon issue
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

function LocationMarker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      if (setPosition) setPosition(e.latlng);
    },
  });

  return position === null ? null : (
    <Marker position={position}></Marker>
  );
}

function ChangeView({ center }) {
  const map = useMap();
  map.setView(center, 13);
  return null;
}

function LocationModal({ isOpen, onClose, onSelectLocation }) {
  const [position, setPosition] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [address, setAddress] = useState('Select your location');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Try to get user's current location on mount
    if (isOpen && !position) {
      handleGetCurrentLocation();
    }
  }, [isOpen]);

  const handleGetCurrentLocation = () => {
    if (navigator.geolocation) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const newPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setPosition(newPos);
          reverseGeocode(newPos.lat, newPos.lng);
          setLoading(false);
        },
        () => {
          setLoading(false);
          // Fallback to a default location (e.g., New Delhi)
          setPosition({ lat: 28.6139, lng: 77.209 });
        }
      );
    }
  };

  const reverseGeocode = async (lat, lng) => {
    try {
      // Changed to use our backend proxy instead of direct nominatim to prevent CORS and 425 Too Early limit
      const response = await fetch(`${import.meta.env.VITE_SERVER_URL || 'http://localhost:8080'}/api/location/reverse?lat=${lat}&lon=${lng}`);
      const data = await response.json();
      if (data.success && data.data) {
        setAddress(data.data.display_name || 'Selected Location');
      } else {
        setAddress('Selected Location');
      }
    } catch (error) {
      console.error('Reverse geocoding failed', error);
      setAddress('Selected Location');
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm) return;
    setLoading(true);
    try {
      // Changed to use our backend proxy instead of direct nominatim to prevent CORS and rate limiting
      const response = await fetch(`${import.meta.env.VITE_SERVER_URL || 'http://localhost:8080'}/api/location/search?q=${encodeURIComponent(searchTerm)}`);
      const resData = await response.json();
      if (resData.success && resData.data && resData.data.length > 0) {
        const newPos = { lat: parseFloat(resData.data[0].lat), lng: parseFloat(resData.data[0].lon) };
        setPosition(newPos);
        setAddress(resData.data[0].display_name);
      }
    } catch (error) {
      console.error('Search failed', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = () => {
    if (position) {
      onSelectLocation({ ...position, address });
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl animate-scaleIn">
        <div className="p-6 border-b flex justify-between items-center bg-green-900 text-white">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <MapPin size={24} /> Select Delivery Location
          </h2>
          <button onClick={onClose} className="hover:bg-white/20 p-2 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search for your area, colony or city..."
                className="w-full pl-10 pr-4 py-3 bg-gray-100 border-none rounded-2xl focus:ring-2 focus:ring-green-600 outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="bg-green-700 text-white px-6 py-3 rounded-2xl font-bold hover:bg-green-800 transition shadow-lg"
            >
              Search
            </button>
          </form>

          <div className="h-[350px] rounded-2xl overflow-hidden relative border-2 border-gray-100 shadow-inner">
            <MapContainer center={position || [28.6139, 77.209]} zoom={13} style={{ height: '100%', width: '100%' }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <LocationMarker position={position} setPosition={(pos) => {
                setPosition(pos);
                reverseGeocode(pos.lat, pos.lng);
              }} />
              {position && <ChangeView center={position} />}
            </MapContainer>

            <button
              onClick={handleGetCurrentLocation}
              className="absolute bottom-6 right-6 z-[1000] bg-white p-4 rounded-2xl shadow-xl text-green-700 hover:text-green-900 hover:scale-105 transition active:scale-95"
              title="Use Current Location"
            >
              <Navigation size={24} fill="currentColor" />
            </button>
          </div>

          <div className="bg-green-50 p-4 rounded-2xl flex items-start gap-3 border border-green-100">
            <MapPin className="text-green-700 mt-1 flex-shrink-0" size={20} />
            <div>
              <p className="text-xs font-bold text-green-800 uppercase tracking-wider mb-1">Selected Address</p>
              <p className="text-sm text-gray-800 line-clamp-2">{address}</p>
            </div>
          </div>
        </div>

        <div className="p-6 bg-gray-50 border-t flex justify-end gap-4">
          <button onClick={onClose} className="px-6 py-3 text-gray-600 font-bold hover:bg-gray-100 rounded-2xl transition">
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={!position}
            className={`px-10 py-3 rounded-2xl font-bold transition shadow-lg ${position ? 'bg-green-700 text-white hover:bg-green-800' : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
          >
            Confirm Location
          </button>
        </div>
      </div>
    </div>
  );
}

export default LocationModal;
