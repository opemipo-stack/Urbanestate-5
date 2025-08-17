import { Link } from "react-router-dom";
import { FaBed, FaBath, FaHome, FaMapMarkerAlt, FaTimes } from "react-icons/fa";

export default function Apartment({ listing, className, onDelete, from }) {
  const agentToken = localStorage.getItem("agentToken");

  return (
    <div className={`group bg-black/80 backdrop-blur-xl rounded-2xl overflow-hidden border border-yellow-400/20 hover:border-yellow-400/40 hover:shadow-2xl hover:shadow-yellow-400/10 hover:translate-y-[-4px] transition-all duration-500 ${className || ""}`}>
      <div className="relative h-48 overflow-hidden">
        <img
          src={listing.images?.[0] || "https://53.fs1.hubspotusercontent-na1.net/hub/53/hubfs/Sales_Blog/real-estate-business-compressor.jpg"}
          alt={listing.name || "Apartment"}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
        />
        <div className="absolute top-3 right-3 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full border border-yellow-400/20">
          <span className="text-white text-sm font-semibold">₦{listing.regularPrice?.toLocaleString() || "550,000"}</span>
        </div>
        <div className="absolute top-3 left-3">
          <div className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 backdrop-blur-sm ${
            listing.availabilityStatus === "Available"
              ? "bg-yellow-400/10 text-yellow-400 border border-yellow-400/20"
              : "bg-gray-200/10 text-red-500 border border-gray-200/20"
          }`}>
            <div className={`w-1.5 h-1.5 rounded-full ${
              listing.availabilityStatus === "Available"
                ? "bg-gray-200"
                : "bg-red-600"
            }`} />
            {listing.availabilityStatus || "Unavailable"}
          </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-0 group-hover:opacity-80 transition-opacity duration-500"></div>
      </div>

      <div className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-6 h-6 rounded-full bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-center">
            <FaMapMarkerAlt className="text-yellow-400 w-3 h-3" />
          </div>
          <span className="text-gray-200 text-xs truncate">{listing.address || "Location not specified"}</span>
        </div>

        <Link to={`/listing/${listing._id}`} state={{ from: from || "public-available-apartments" }}>
          <h3 className="text-lg font-semibold text-white mb-1 group-hover:text-yellow-400 transition-colors duration-300">
            {listing.name || "Metropolitan Haven"}
          </h3>
        </Link>

        <p className="text-gray-200 text-xs line-clamp-2 mb-3">
          {(listing.description || "A chic and fully-furnished 2-bedroom apartment with panoramic city views").substring(0, 100)}...{' '}
          <Link 
            to={`/listing/${listing._id}`} 
            state={{ from: from || "public-available-apartments" }}
            className="text-yellow-400 hover:text-yellow-300 transition-colors duration-200 inline-flex items-center gap-1"
          >
            More
          </Link>
        </p>

        <div className="flex flex-wrap gap-1.5 mb-4">
          <div className="flex items-center gap-1.5 bg-yellow-400/10 rounded-full px-2.5 py-1 border border-yellow-400/20 hover:bg-yellow-400/20 transition-all duration-300">
            <FaBed className="text-yellow-400 w-3 h-3" />
            <span className="text-gray-200 text-xs">{listing.bedrooms || 2} Beds</span>
          </div>
          <div className="flex items-center gap-1.5 bg-yellow-400/10 rounded-full px-2.5 py-1 border border-yellow-400/20 hover:bg-yellow-400/20 transition-all duration-300">
            <FaBath className="text-yellow-400 w-3 h-3" />
            <span className="text-gray-200 text-xs">{listing.bathrooms || 2} Baths</span>
          </div>
          <div className="flex items-center gap-1.5 bg-yellow-400/10 rounded-full px-2.5 py-1 border border-yellow-400/20 hover:bg-yellow-400/20 transition-all duration-300">
            <FaHome className="text-yellow-400 w-3 h-3" />
            <span className="text-gray-200 text-xs">{listing.category || "Villa"}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-yellow-400/20">
          <Link
            to={`/listing/${listing._id}`}
            state={{ from: from || "public-available-apartments" }}
            className="w-full bg-gradient-to-r from-yellow-400 to-yellow-600 text-black px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 hover:shadow-lg hover:shadow-yellow-400/25 focus:outline-none focus:ring-2 focus:ring-yellow-400/50 focus:ring-offset-2 focus:ring-offset-black active:scale-95 transform hover:translate-y-[-2px]"
          >
            View Details
          </Link>
        </div>

        {agentToken && (
          <div className="mt-3 pt-3 border-t border-yellow-400/20">
            <button
              onClick={() => {
                console.log("Delete button clicked for listing:", listing._id); // Debug log
                onDelete(listing._id);
              }}
              className="w-full px-4 py-2 bg-gray-200/10 text-gray-200 text-xs font-medium rounded-xl border border-gray-200/20 hover:bg-gray-200/20 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-gray-200/40 focus:ring-offset-2 focus:ring-offset-black active:scale-95 group"
            >
              <span className="flex items-center justify-center gap-1.5">
                <FaTimes className="w-3 h-3" />
                <span>Delete Property</span>
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}