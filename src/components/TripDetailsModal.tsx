import React, { useState, useEffect, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import axios from "axios";
import {
  Search,
  MapPin,
  Navigation,
  X,
  Calendar,
  ChevronRight,
  ChevronLeft,
  AlertCircle,
} from "lucide-react";
import { useToast } from "@/context";

import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

interface TripDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (tripData: {
    deliveryDatetime: string;
    deliveryLocation: { lat: number; lng: number } | null;
    pickupDatetime: string;
    pickupLocation: { lat: number; lng: number } | null;
  }) => void;
  initialTripDetails?: {
    deliveryDatetime?: string;
    deliveryLocation?: { lat: number; lng: number } | null;
    pickupDatetime?: string;
    pickupLocation?: { lat: number; lng: number } | null;
  } | null;
}

interface TripDetails {
  datetime: string;
  location: { lat: number; lng: number } | null;
}

type Step = "delivery" | "pickup";

const LocationMarker = ({
  position,
  setPosition,
}: {
  position: L.LatLng | null;
  setPosition: (pos: L.LatLng) => void;
}) => {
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

  return position === null ? null : <Marker position={position}></Marker>;
};

const MapUpdater = ({ center }: { center: [number, number] }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 16);
  }, [center, map]);
  return null;
};

// Add wiggle animation styles
const wiggleStyle = `
  @keyframes wiggle {
    0%, 100% { transform: translateX(0); }
    10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
    20%, 40%, 60%, 80% { transform: translateX(5px); }
  }
  
  .wiggle-animation {
    animation: wiggle 0.5s ease-in-out;
  }
`;

// Inject styles
if (typeof document !== "undefined") {
  const style = document.createElement("style");
  style.innerHTML = wiggleStyle;
  document.head.appendChild(style);
}

const TripDetailsModal: React.FC<TripDetailsModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  initialTripDetails,
}) => {
  const toast = useToast();
  const [currentStep, setCurrentStep] = useState<Step>("delivery");
  const [deliveryDetails, setDeliveryDetails] = useState<TripDetails>({
    datetime: "",
    location: null,
  });
  const [pickupDetails, setPickupDetails] = useState<TripDetails>({
    datetime: "",
    location: null,
  });

  const [position, setPosition] = useState<L.LatLng | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const [mapCenter, setMapCenter] = useState<[number, number]>([
    40.7128, -74.006,
  ]);

  const [error, setError] = useState<string | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!isOpen) return;

    setCurrentStep("delivery");
    // Pre-fill with initial trip details if available
    if (initialTripDetails) {
      setDeliveryDetails({
        datetime: initialTripDetails.deliveryDatetime || "",
        location: initialTripDetails.deliveryLocation || null,
      });
      setPickupDetails({
        datetime: initialTripDetails.pickupDatetime || "",
        location: initialTripDetails.pickupLocation || null,
      });
      // Set map position to delivery location if available
      if (initialTripDetails.deliveryLocation) {
        setMapCenter([
          initialTripDetails.deliveryLocation.lat,
          initialTripDetails.deliveryLocation.lng,
        ]);
      }
    } else {
      setDeliveryDetails({ datetime: "", location: null });
      setPickupDetails({ datetime: "", location: null });
    }
    setPosition(null);
    setSearchQuery("");
    setError(null);
  }, [isOpen, initialTripDetails]);

  useEffect(() => {
    if (currentStep === "delivery" && deliveryDetails.location) {
      setPosition(
        new L.LatLng(
          deliveryDetails.location.lat,
          deliveryDetails.location.lng,
        ),
      );
    } else if (currentStep === "pickup" && pickupDetails.location) {
      setPosition(
        new L.LatLng(pickupDetails.location.lat, pickupDetails.location.lng),
      );
    } else {
      setPosition(null);
    }
  }, [currentStep, deliveryDetails.location, pickupDetails.location]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Auto-scroll to error when it appears
  useEffect(() => {
    if (error && errorRef.current && contentRef.current) {
      // Scroll to the error message with a small delay to ensure DOM is updated
      setTimeout(() => {
        errorRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 50);
    }
  }, [error]);

  const formatDateTimeLocal = (date: Date) => {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const day = date.getDate().toString().padStart(2, "0");
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const getMinDate = () => {
    return formatDateTimeLocal(new Date());
  };

  const getCurrentDetails = () => {
    return currentStep === "delivery" ? deliveryDetails : pickupDetails;
  };

  const setCurrentDetails = (details: TripDetails) => {
    if (currentStep === "delivery") {
      setDeliveryDetails(details);
    } else {
      setPickupDetails(details);
    }
  };

  const validateDateTime = (datetime: string): boolean => {
    const date = new Date(datetime);
    const now = new Date();

    if (date <= now) {
      setError("Date and time must be in the future.");
      return false;
    }

    const maxDate = new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000);
    if (date > maxDate) {
      setError("Booking must be within the next 15 days.");
      return false;
    }

    if (date.getMinutes() !== 0 && date.getMinutes() !== 30) {
      setError("Time must be on the hour or half-hour (e.g., 10:00, 10:30).");
      return false;
    }

    if (currentStep === "pickup" && deliveryDetails.datetime) {
      const deliveryDate = new Date(deliveryDetails.datetime);
      const diffMs = date.getTime() - deliveryDate.getTime();
      const diffHours = diffMs / (1000 * 60 * 60);

      if (date <= deliveryDate) {
        setError("Pickup time must be after delivery time.");
        return false;
      }

      if (diffHours < 8) {
        setError("Minimum booking duration is 8 hours.");
        return false;
      }
      if (diffHours > 15 * 24) {
        setError("Maximum booking duration is 15 days.");
        return false;
      }
    }

    setError(null);
    return true;
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    try {
      const response = await axios.get(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`,
      );

      if (response.data && response.data.length > 0) {
        const { lat, lon } = response.data[0];
        const newPos = new L.LatLng(parseFloat(lat), parseFloat(lon));
        setPosition(newPos);
        setMapCenter([parseFloat(lat), parseFloat(lon)]);
      } else {
        toast.warning("No location found", "Try a different search term");
      }
    } catch {
      toast.error("Failed to search location", "Please try again");
    }
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error(
        "Geolocation not supported",
        "Your browser does not support geolocation",
      );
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
        toast.error("Location access denied", "Please enable location access");
      },
      { enableHighAccuracy: true },
    );
  };

  const handleNext = () => {
    const currentDetails = getCurrentDetails();

    if (!currentDetails.datetime) {
      setError("Please select a date and time.");
      return;
    }

    if (!validateDateTime(currentDetails.datetime)) {
      return;
    }

    if (!position) {
      setError("Please select a location on the map.");
      return;
    }

    setCurrentDetails({
      datetime: currentDetails.datetime,
      location: { lat: position.lat, lng: position.lng },
    });

    if (currentStep === "delivery") {
      setCurrentStep("pickup");
      setError(null);
    } else {
      handleFinalConfirm();
    }
  };

  const handleBack = () => {
    if (currentStep === "pickup") {
      setCurrentStep("delivery");
      setError(null);
    }
  };

  const handleFinalConfirm = () => {
    const finalPickupDetails = {
      datetime: pickupDetails.datetime,
      location: position ? { lat: position.lat, lng: position.lng } : null,
    };

    if (!finalPickupDetails.datetime || !finalPickupDetails.location) {
      setError("Please complete all pickup details.");
      return;
    }

    // Return structured data instead of string
    const tripData = {
      deliveryDatetime: deliveryDetails.datetime,
      deliveryLocation: deliveryDetails.location,
      pickupDatetime: finalPickupDetails.datetime,
      pickupLocation: finalPickupDetails.location,
    };

    onConfirm(tripData);
    onClose();
  };

  if (!isOpen) return null;

  const currentDetails = getCurrentDetails();
  const stepTitle =
    currentStep === "delivery" ? "Delivery Details" : "Pickup Details";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-2 sm:p-4">
      <div className="bg-white dark:bg-slate-800 rounded-lg sm:rounded-xl shadow-2xl w-full max-w-5xl overflow-hidden flex flex-col h-[90vh] sm:h-[700px] sm:max-h-[90vh]">
        <div className="p-3 sm:p-4 border-b border-slate-200 dark:border-slate-700 bg-primary text-white">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-lg sm:text-xl font-bold flex items-center gap-2">
              <Calendar className="w-4 sm:w-5 h-4 sm:h-5" />
              <span className="hidden sm:inline">Set Trip Details</span>
              <span className="sm:hidden">Trip Details</span>
            </h3>
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white transition-colors"
            >
              <X className="w-5 sm:w-6 h-5 sm:h-6" />
            </button>
          </div>

          <div className="flex items-center gap-2 mt-3">
            <div
              className={`flex-1 h-2 rounded-full ${
                currentStep === "delivery" ? "bg-accent" : "bg-white/30"
              }`}
            ></div>
            <ChevronRight className="w-4 h-4" />
            <div
              className={`flex-1 h-2 rounded-full ${
                currentStep === "pickup" ? "bg-accent" : "bg-white/30"
              }`}
            ></div>
          </div>
          <p className="text-sm text-white/80 mt-2">{stepTitle}</p>
        </div>

        <div
          className="flex-1 overflow-y-auto p-3 sm:p-6 space-y-3 sm:space-y-4"
          ref={contentRef}
        >
          {error && (
            <div
              ref={errorRef}
              className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-2 sm:p-3 rounded-lg text-xs sm:text-sm flex items-start gap-2 wiggle-animation"
            >
              <AlertCircle className="w-4 sm:w-5 h-4 sm:h-5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-2">
            <label className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wide">
              {currentStep === "delivery" ? "Delivery" : "Pickup"} Date & Time
            </label>
            <input
              type="datetime-local"
              value={currentDetails.datetime}
              onChange={(e) => {
                setCurrentDetails({
                  ...currentDetails,
                  datetime: e.target.value,
                });
                setError(null);
              }}
              min={getMinDate()}
              className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-slate-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-slate-50 dark:bg-slate-700 dark:text-white text-sm sm:text-base"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              <span className="hidden sm:inline">
                Pick a time in 30-min intervals (e.g., 10:00, 10:30)
              </span>
              <span className="sm:hidden">30-min intervals</span>
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wide">
              {currentStep === "delivery" ? "Delivery" : "Pickup"} Location
            </label>

            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex-grow flex gap-2 relative order-2 sm:order-1">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  placeholder="Search address..."
                  className="flex-grow px-3 sm:px-4 py-2 pl-9 sm:pl-10 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                />
                <Search className="absolute left-2.5 sm:left-3 top-2.5 w-4 sm:w-5 h-4 sm:h-5 text-slate-400" />
                <button
                  onClick={handleSearch}
                  className="bg-accent text-slate-900 px-3 sm:px-4 py-2 rounded-lg font-bold hover:bg-accent/90 transition-colors text-sm hidden sm:block"
                >
                  Search
                </button>
              </div>

              <button
                onClick={getCurrentLocation}
                disabled={isLocating}
                className="flex items-center justify-center gap-2 bg-primary/10 border border-primary/30 text-primary px-3 py-2 rounded-lg hover:bg-primary/20 transition-colors disabled:opacity-50 order-1 sm:order-2 text-sm font-medium"
              >
                {isLocating ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                ) : (
                  <Navigation className="w-4 h-4" />
                )}
                <span className="hidden sm:inline">Locate</span>
              </button>
            </div>

            <div className="h-48 sm:h-64 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
              <MapContainer
                center={mapCenter}
                zoom={13}
                scrollWheelZoom={true}
                style={{ height: "100%", width: "100%" }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <LocationMarker position={position} setPosition={setPosition} />
                <MapUpdater center={mapCenter} />
              </MapContainer>
            </div>

            {position && (
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 flex items-center gap-1 break-all">
                <MapPin className="w-3 sm:w-4 h-3 sm:h-4 flex-shrink-0" />
                <span className="hidden sm:inline">
                  Selected: {position.lat.toFixed(6)}, {position.lng.toFixed(6)}
                </span>
                <span className="sm:hidden">
                  {position.lat.toFixed(4)}, {position.lng.toFixed(4)}
                </span>
              </p>
            )}
          </div>
        </div>

        <div className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-700 flex flex-col-reverse sm:flex-row justify-between gap-2 sm:gap-0 bg-slate-50 dark:bg-slate-900">
          <button
            onClick={currentStep === "delivery" ? onClose : handleBack}
            className="px-3 sm:px-4 py-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors font-medium flex items-center justify-center sm:justify-start gap-2 text-sm"
          >
            {currentStep === "pickup" && <ChevronLeft className="w-4 h-4" />}
            {currentStep === "delivery" ? "Cancel" : "Back"}
          </button>
          <button
            onClick={handleNext}
            className="px-4 sm:px-6 py-2 rounded-lg bg-primary text-white hover:bg-primary/90 transition-colors font-bold shadow-lg shadow-primary/20 flex items-center justify-center gap-2 text-sm"
          >
            {currentStep === "delivery" ? "Next" : "Confirm Trip"}
            {currentStep === "delivery" && <ChevronRight className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TripDetailsModal;
