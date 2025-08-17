import React from "react";
import { Link } from "react-router-dom";
import { FaMapMarkerAlt, FaBed, FaBath, FaHome } from "react-icons/fa";

export default function BookedListingItem({ booking }) {
  return (
    <div className="group backdrop-blur-xl bg-gradient-to-br from-[#030712]/40 via-[#0F172A]/30 to-[#1E293B]/40 rounded-xl border border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[#6366F1]/5 transition-all duration-500 overflow-hidden">
      {booking.listing ? (
        <>
          {/* Image Section */}
          <div className="relative w-full h-[200px] overflow-hidden">
            <img
              src={
                booking.listing?.images?.[0] ||
                "https://53.fs1.hubspotusercontent-na1.net/hub/53/hubfs/Sales_Blog/real-estate-business-compressor.jpg"
              }
              alt={booking.listing?.name || "Apartment"}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#030712]/80 via-[#030712]/20 to-transparent" />

            {/* Payment Status Badge */}
            <div className="absolute top-3 right-3">
              <div
                className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 backdrop-blur-sm ${
                  booking.paymentStatus === "success"
                    ? "bg-green-500/10 text-green-400 border border-green-500/20"
                    : "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                }`}
              >
                <div
                  className={`w-1.5 h-1.5 rounded-full ${
                    booking.paymentStatus === "success"
                      ? "bg-green-400"
                      : "bg-yellow-400"
                  }`}
                />
                {booking.paymentStatus === "success" ? "Paid" : "Pending"}
              </div>
            </div>
          </div>

          {/* Content Section */}
          <div className="p-4 space-y-3">
            {/* Title */}
            <Link to={`/listing/${booking.listing._id}`} className="block group/title">
              <h2 className="text-base font-semibold text-gray-100 line-clamp-1 group-hover/title:text-white transition-colors duration-200">
                {booking.listing.name}
              </h2>
            </Link>

            {/* Address */}
            <div className="flex items-center gap-1.5 text-gray-400 text-sm">
              <FaMapMarkerAlt className="w-3.5 h-3.5" />
              <span className="line-clamp-1">{booking.listing.address}</span>
            </div>

            {/* Description */}
            <p className="text-gray-400 text-sm line-clamp-2">{booking.listing.description}</p>

            {/* Features */}
            <div className="flex flex-wrap gap-2">
              <div className="flex items-center gap-1.5 bg-[#1A1F2E] px-2.5 py-1 rounded-lg text-sm border border-gray-700/50">
                <FaBed className="text-indigo-400 w-3.5 h-3.5" />
                <span className="text-gray-300">{booking.listing.bedrooms}</span>
              </div>
              <div className="flex items-center gap-1.5 bg-[#1A1F2E] px-2.5 py-1 rounded-lg text-sm border border-gray-700/50">
                <FaBath className="text-indigo-400 w-3.5 h-3.5" />
                <span className="text-gray-300">{booking.listing.bathrooms} Baths</span>
              </div>
              <div className="flex items-center gap-1.5 bg-[#1A1F2E] px-2.5 py-1 rounded-lg text-sm border border-gray-700/50">
                <FaHome className="text-indigo-400 w-3.5 h-3.5" />
                <span className="text-gray-300">{booking.listing.category}</span>
              </div>
            </div>

            {/* Booking Details */}
            <div className="pt-3 space-y-2 border-t border-white/5">
              <div className="flex justify-between items-center text-sm">
                <span className="text-[#9CA3AF]">Booked on:</span>
                <span className="text-white">{booking.bookingDate}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-[#9CA3AF]">Amount:</span>
                <span className="text-white">
                  ₦{booking.listing.regularPrice.toLocaleString()}
                </span>
              </div>
            </div>

            {/* View Details Button */}
            <div className="pt-3 flex justify-end">
              <Link
                to={`/listing/${booking.listing._id}`}
                className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white px-4 py-2 rounded-lg transition-all duration-300 text-sm font-medium shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/20"
              >
                View Details
              </Link>
            </div>
          </div>
        </>
      ) : (
        <div className="p-4 space-y-3">
          {/* Title */}
          <h2 className="text-base font-semibold text-gray-100">
            Listing Unavailable
          </h2>

          {/* Description */}
          <p className="text-gray-400 text-sm">
            The apartment associated with this booking is no longer available.
          </p>

          {/* Payment Status Badge */}
          <div className="inline-block">
            <div
              className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 backdrop-blur-sm ${
                booking.paymentStatus === "success"
                  ? "bg-green-500/10 text-green-400 border border-green-500/20"
                  : "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
              }`}
            >
              <div
                className={`w-1.5 h-1.5 rounded-full ${
                  booking.paymentStatus === "success"
                    ? "bg-green-400"
                    : "bg-yellow-400"
                }`}
              />
              {booking.paymentStatus === "success" ? "Paid" : "Pending"}
            </div>
          </div>

          {/* Booking Details */}
          <div className="pt-3 space-y-2 border-t border-white/5">
            <div className="flex justify-between items-center text-sm">
              <span className="text-[#9CA3AF]">Booked on:</span>
              <span className="text-white">{booking.bookingDate}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-[#9CA3AF]">Amount:</span>
              <span className="text-white">
                ₦{booking.amount.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}