import React from 'react';
import { FaMapMarkerAlt, FaBed, FaBath, FaTags, FaParking, FaChair, FaMoneyBillWave, FaCalendarAlt } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const ListingCard = ({ listing, index }) => {
  const navigate = useNavigate();

  const handleViewDetails = () => {
    navigate(`/listing/${listing._id}`, {
      state: { from: "public-available-apartments" }
    });
  };

  if (!listing) {
    return null;
  }

  return (
    <div 
      id={`booking-${listing._id}`}
      className="group bg-black backdrop-blur-md rounded-xl overflow-hidden border border-yellow-400/20 hover:border-yellow-400/40 hover:shadow-lg hover:shadow-yellow-400/10 transition-all duration-300 animate-slide-up-delay-0"
    >
      <div className="relative h-56 overflow-hidden">
        <img
          src={listing.images?.[0] || 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80'}
          alt={listing.name || 'Apartment'}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80';
          }}
        />
        <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full border border-yellow-400/20">
          <div className="flex items-center gap-2">
            <FaMoneyBillWave className="text-yellow-400 w-3 h-3" />
            <span className="text-white text-sm font-medium">₦{listing.regularPrice?.toLocaleString() || '0'}</span>
          </div>
        </div>
        {listing.type === "rent" && (
          <div className="absolute top-12 right-3 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full border border-yellow-400/20">
            <div className="flex items-center gap-2">
              <FaCalendarAlt className="text-yellow-400 w-3 h-3" />
              <span className="text-white text-xs">per month</span>
            </div>
          </div>
        )}
        <div className="absolute top-3 left-3">
          <div className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 backdrop-blur-sm ${
            listing.availabilityStatus === "Available"
              ? "bg-green-500/10 text-green-400 border border-green-500/20"
              : "bg-red-500/10 text-red-400 border border-red-500/20"
          }`}>
            <div className={`w-1.5 h-1.5 rounded-full ${
              listing.availabilityStatus === "Available"
                ? "bg-green-400"
                : "bg-red-400"
            }`} />
            {listing.availabilityStatus || "Status Unknown"}
          </div>
        </div>
      </div>

      <div className="p-5">
        <div className="flex items-center gap-2 mb-3">
          <FaMapMarkerAlt className="text-yellow-400 w-4 h-4" />
          <span className="text-gray-300 text-sm truncate">{listing.address || 'Location not specified'}</span>
        </div>

        <h3 className="text-xl font-semibold text-white mb-2 hover:text-yellow-400 transition-colors duration-300 line-clamp-1">
          {listing.name || 'Unnamed Property'}
        </h3>

        <p className="text-gray-400 text-sm line-clamp-2 mb-4">
          {listing.description || 'No description available'}
        </p>

        <div className="flex flex-wrap gap-2 mb-5">
          <div className="flex items-center gap-1.5 bg-yellow-400/10 rounded-full px-3 py-1.5 border border-yellow-400/20">
            <FaBed className="text-yellow-400 w-3 h-3" />
            <span className="text-gray-300 text-xs">{listing.bedrooms || 0} Beds</span>
          </div>
          <div className="flex items-center gap-1.5 bg-yellow-400/10 rounded-full px-3 py-1.5 border border-yellow-400/20">
            <FaBath className="text-yellow-400 w-3 h-3" />
            <span className="text-gray-300 text-xs">{listing.bathrooms || 0} Baths</span>
          </div>
          <div className="flex items-center gap-1.5 bg-yellow-400/10 rounded-full px-3 py-1.5 border border-yellow-400/20">
            <FaTags className="text-yellow-400 w-3 h-3" />
            <span className="text-gray-300 text-xs">{listing.category || 'Uncategorized'}</span>
          </div>
          {listing.furnished && (
            <div className="flex items-center gap-1.5 bg-yellow-400/10 rounded-full px-3 py-1.5 border border-yellow-400/20">
              <FaChair className="text-yellow-400 w-3 h-3" />
              <span className="text-gray-300 text-xs">Furnished</span>
            </div>
          )}
        </div>

        <button
          onClick={handleViewDetails}
          className="w-full bg-gradient-to-r from-yellow-400 to-yellow-600 text-black px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 hover:shadow-md hover:shadow-yellow-400/30"
        >
          View Details
        </button>
      </div>
    </div>
  );
};

export default ListingCard;