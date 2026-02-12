import React, { useState, memo } from "react";
import {
  Fuel,
  Gauge,
  Users,
  Star,
  Car,
  Sparkles,
  Check,
  Loader2,
  CalendarCheck,
} from "lucide-react";
import { bookingService } from "@/services";
import { useToast } from "@/context";
import type { CarEmbedding, TripDetails } from "@/types";

interface CarCardProps {
  car: CarEmbedding;
  onSelect?: (car: CarEmbedding) => void;
  tripDetails?: TripDetails | null;
}

const formatDateForApi = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}:00`;
};

const CarCard: React.FC<CarCardProps> = ({ car, onSelect, tripDetails }) => {
  const { metadata } = car;
  const [isBooking, setIsBooking] = useState(false);
  const toast = useToast();

  // Check if we have all required trip details to book
  const canBook = Boolean(
    tripDetails?.startDate &&
    tripDetails?.endDate &&
    tripDetails?.deliveryLocation &&
    tripDetails?.pickupLocation,
  );

  // Handle booking
  const handleBookNow = async (e: React.MouseEvent) => {
    e.stopPropagation();

    if (!canBook || !tripDetails) {
      toast.warning("Please set your trip details first (dates and locations)");
      return;
    }

    setIsBooking(true);

    try {
      const response = await bookingService.createFreezeBooking({
        car_id: metadata.car_id,
        start_date: formatDateForApi(tripDetails.startDate!),
        end_date: formatDateForApi(tripDetails.endDate!),
        delivery_location: {
          longitude: tripDetails.deliveryLocation!.lng,
          latitude: tripDetails.deliveryLocation!.lat,
        },
        pickup_location: {
          longitude: tripDetails.pickupLocation!.lng,
          latitude: tripDetails.pickupLocation!.lat,
        },
      });

      toast.success("Booking created! Redirecting...");
      window.location.href = `http://localhost:4200/freeze?freeze_id=${response.freeze_id}`;
    } catch (error: unknown) {
      const err = error as {
        response?: { data?: { detail?: string } };
        message?: string;
      };
      const errorMsg =
        err.response?.data?.detail || err.message || "Failed to create booking";
      toast.error(errorMsg);
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <div
      className="group bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-900 rounded-lg sm:rounded-2xl shadow-lg hover:shadow-2xl border border-slate-200/50 dark:border-slate-700/50 overflow-hidden w-[280px] sm:w-[300px] flex-shrink-0 transition-all duration-300 hover:-translate-y-1 cursor-pointer"
      onClick={() => onSelect?.(car)}
    >
      {/* Header */}
      <div className="relative bg-gradient-to-r from-primary to-primary/80 px-3 sm:px-4 py-3 sm:py-4">
        <div className="flex items-center justify-between mb-2 gap-2">
          <span className="bg-white/20 backdrop-blur-sm text-white text-xs font-bold px-2.5 sm:px-3 py-1 rounded-full uppercase tracking-wide">
            {metadata.category}
          </span>
          {metadata.available && (
            <span className="flex items-center gap-1 bg-green-400/20 backdrop-blur-sm text-green-100 text-xs font-medium px-2 py-1 rounded-full whitespace-nowrap">
              <Check className="w-3 h-3 flex-shrink-0" />
              <span className="hidden sm:inline">Available</span>
            </span>
          )}
        </div>

        <h3 className="font-bold text-lg sm:text-xl text-white capitalize tracking-tight line-clamp-1">
          {metadata.brand} {metadata.model}
        </h3>
        <p className="text-white/70 text-xs sm:text-sm capitalize">
          {metadata.manufacture_year} • {metadata.color}
        </p>

        <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/5 rounded-full blur-2xl" />
      </div>

      {/* Price Section */}
      <div className="px-3 sm:px-4 py-2.5 sm:py-3 bg-gradient-to-r from-accent/10 to-accent/5 dark:from-accent/20 dark:to-accent/10 border-b border-slate-200/50 dark:border-slate-700/50">
        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide font-medium">
              From
            </p>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl sm:text-3xl font-black text-primary dark:text-accent">
                ₹{metadata.price_per_hour}
              </span>
              <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
                /hr
              </span>
            </div>
          </div>
          <div className="text-right bg-white dark:bg-slate-800 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg shadow-sm text-xs">
            <p className="text-xs text-slate-400">Daily</p>
            <p className="font-bold text-slate-700 dark:text-slate-200 text-sm">
              ₹{metadata.price_per_day}
            </p>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-3 sm:p-4 space-y-3 sm:space-y-4">
        {/* Rating */}
        <div className="flex items-center gap-1.5 sm:gap-2 bg-yellow-50 dark:bg-yellow-900/20 px-2.5 sm:px-3 py-2 rounded-lg sm:rounded-xl h-10 sm:h-[42px] text-xs sm:text-sm">
          {metadata.reviews.has_reviews ? (
            <>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.floor(metadata.reviews.average_rating || 0)
                        ? "fill-yellow-400 text-yellow-400"
                        : "fill-slate-200 text-slate-200 dark:fill-slate-600 dark:text-slate-600"
                    }`}
                  />
                ))}
              </div>
              <span className="font-bold text-slate-700 dark:text-slate-200">
                {metadata.reviews.average_rating}
              </span>
              <span className="text-xs text-slate-500">
                ({metadata.reviews.total_reviews} reviews)
              </span>
            </>
          ) : (
            <>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 fill-slate-200 text-slate-200 dark:fill-slate-600 dark:text-slate-600"
                  />
                ))}
              </div>
              <span className="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap">
                No reviews
              </span>
            </>
          )}
        </div>

        {/* Specs Grid */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          <div className="flex flex-col items-center bg-slate-100/80 dark:bg-slate-700/50 p-2 sm:p-3 rounded-lg sm:rounded-xl transition-colors group-hover:bg-slate-100 dark:group-hover:bg-slate-700">
            <div className="w-6 sm:w-8 h-6 sm:h-8 bg-primary/10 dark:bg-primary/20 rounded-full flex items-center justify-center mb-0.5 sm:mb-1.5">
              <Fuel className="w-3 sm:w-4 h-3 sm:h-4 text-primary dark:text-accent" />
            </div>
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 capitalize text-center">
              {metadata.fuel_type}
            </span>
          </div>
          <div className="flex flex-col items-center bg-slate-100/80 dark:bg-slate-700/50 p-2 sm:p-3 rounded-lg sm:rounded-xl transition-colors group-hover:bg-slate-100 dark:group-hover:bg-slate-700">
            <div className="w-6 sm:w-8 h-6 sm:h-8 bg-primary/10 dark:bg-primary/20 rounded-full flex items-center justify-center mb-0.5 sm:mb-1.5">
              <Gauge className="w-3 sm:w-4 h-3 sm:h-4 text-primary dark:text-accent" />
            </div>
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 capitalize text-center">
              {metadata.transmission}
            </span>
          </div>
          <div className="flex flex-col items-center bg-slate-100/80 dark:bg-slate-700/50 p-2 sm:p-3 rounded-lg sm:rounded-xl transition-colors group-hover:bg-slate-100 dark:group-hover:bg-slate-700">
            <div className="w-6 sm:w-8 h-6 sm:h-8 bg-primary/10 dark:bg-primary/20 rounded-full flex items-center justify-center mb-0.5 sm:mb-1.5">
              <Users className="w-3 sm:w-4 h-3 sm:h-4 text-primary dark:text-accent" />
            </div>
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 text-center">
              {metadata.seats}S
            </span>
          </div>
        </div>

        {/* Features */}
        {metadata.features && metadata.features.length > 0 && (
          <div className="space-y-1.5 sm:space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
              <Sparkles className="w-3 h-3" />
              <span className="hidden sm:inline">Features</span>
              <span className="sm:hidden">Specs</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {metadata.features.slice(0, 3).map((feature, idx) => (
                <span
                  key={idx}
                  className="text-xs bg-gradient-to-r from-slate-100 to-slate-50 dark:from-slate-700 dark:to-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-lg capitalize border border-slate-200/50 dark:border-slate-600/50"
                >
                  {feature}
                </span>
              ))}
              {metadata.features.length > 3 && (
                <span className="text-xs text-primary dark:text-accent font-medium px-1.5 py-0.5">
                  +{metadata.features.length - 3}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Book Now Button */}
        <button
          onClick={handleBookNow}
          disabled={isBooking || !canBook}
          className={`w-full py-2 sm:py-2.5 px-3 sm:px-4 rounded-lg sm:rounded-xl font-semibold text-xs sm:text-sm transition-all duration-200 flex items-center justify-center gap-1.5 sm:gap-2 ${
            canBook
              ? "bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary text-white shadow-md hover:shadow-lg active:scale-[0.98]"
              : "bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 cursor-not-allowed"
          }`}
          title={
            !canBook ? "Please set your trip details first" : "Book this car"
          }
        >
          {isBooking ? (
            <>
              <Loader2 className="w-3 sm:w-4 h-3 sm:h-4 animate-spin" />
              <span className="hidden sm:inline">Creating Booking...</span>
              <span className="sm:hidden">Booking...</span>
            </>
          ) : (
            <>
              <CalendarCheck className="w-3 sm:w-4 h-3 sm:h-4" />
              <span className="hidden sm:inline">
                {canBook ? "Book Now" : "Set Trip Details"}
              </span>
              <span className="sm:hidden">
                {canBook ? "Book" : "Trip Details"}
              </span>
            </>
          )}
        </button>

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 sm:pt-3 border-t border-slate-200/50 dark:border-slate-700/50 text-xs">
          <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
            <Car className="w-3 sm:w-4 h-3 sm:h-4 flex-shrink-0" />
            <span className="font-medium line-clamp-1">
              {metadata.mileage} km/l
            </span>
          </div>
          <button className="text-primary dark:text-accent hover:underline font-bold whitespace-nowrap">
            Details →
          </button>
        </div>
      </div>
    </div>
  );
};

CarCard.displayName = "CarCard";

export default memo(CarCard);
