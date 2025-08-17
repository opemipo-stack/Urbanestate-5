import React, { useEffect, useState } from "react";
import { FaEnvelope, FaUser, FaMoneyBill, FaList, FaRegClipboard, FaChartLine, FaCalendar, FaMapMarkerAlt, FaPhone, FaShieldAlt, FaBuilding, FaCheckCircle, FaStar } from "react-icons/fa";

export default function Profile({ agentData }) {
  const [profileData, setProfileData] = useState(null);

  useEffect(() => {
    if (agentData) {
      setProfileData(agentData);
    } else {
      const storedData = localStorage.getItem("currentUser");
      if (storedData) {
        setProfileData(JSON.parse(storedData));
      }
    }
  }, [agentData]);

  if (!profileData) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-yellow-400"></div>
      </div>
    );
  }

  return (
    <main className="min-h-screen py-6 sm:py-8 px-4 sm:px-6 lg:px-8 bg-black text-white relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-[0.02] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
      <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/[0.03] via-transparent to-yellow-400/[0.03] animate-gradient" />

      <div className="max-w-7xl mx-auto">
        <div className="bg-black/80 rounded-xl sm:rounded-2xl border border-yellow-400/20">
          {/* Profile Header Section */}
          <div className="relative h-48 sm:h-56">
            <div className="absolute inset-0 bg-black" />
            <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 flex items-center">
              <div className="flex items-center gap-4 sm:gap-6">
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-2xl blur-md opacity-50 group-hover:opacity-75 transition-all duration-300" />
                  <div className="relative w-16 h-16 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center text-black text-2xl sm:text-4xl font-bold shadow-md">
                    {profileData.username ? profileData.username[0].toUpperCase() : "A"}
                  </div>
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-white">
                    {profileData.username || "Agent"}
                  </h1>
                  <div className="flex items-center gap-2 text-gray-200">
                    <FaCheckCircle className="text-yellow-400 w-4 h-4 sm:w-5 sm:h-5" />
                    <span className="text-sm sm:text-base">Verified Agent</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6 sm:p-8">
            {/* Left Column - Agent Information & Guidelines */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-black/80 p-4 sm:p-6 rounded-xl border border-yellow-400/20 hover:border-yellow-400/40 transition-all duration-300">
                <h2 className="text-lg sm:text-xl font-semibold text-white flex items-center gap-3">
                  <FaUser className="text-yellow-400 w-5 h-5" />
                  Personal Information
                </h2>
                <div className="mt-4 space-y-4 text-gray-200">
                  <div className="flex items-center gap-3">
                    <FaEnvelope className="w-5 h-5 text-yellow-400" />
                    <span className="text-sm sm:text-base">{profileData.email || "N/A"}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <FaPhone className="w-5 h-5 text-yellow-400" />
                    <span className="text-sm sm:text-base">{profileData.phone || "N/A"}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <FaMapMarkerAlt className="w-5 h-5 text-yellow-400" />
                    <span className="text-sm sm:text-base">{profileData.location || "Lagos, Nigeria"}</span>
                </div>
                </div>
              </div>

              <div className="bg-black/80 p-4 sm:p-6 rounded-xl border border-yellow-400/20 hover:border-yellow-400/40 transition-all duration-300">
                <div className="flex items-center gap-3 mb-4">
                  <FaShieldAlt className="text-yellow-400 w-5 h-5" />
                  <h3 className="text-lg sm:text-xl font-semibold text-white">Agent Guidelines</h3>
                </div>
                <ul className="space-y-3 text-gray-200">
                  {["Always verify property details", "Keep your profile updated", "Respond to inquiries promptly", "Maintain professional conduct", "Report suspicious activities"].map((tip, index) => (
                    <li key={index} className="flex items-start gap-3 text-sm sm:text-base">
                      <div className="w-2 h-2 mt-2 rounded-full bg-yellow-400 flex-shrink-0" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
          </div>
            </div>

            {/* Right Column - Stats, Ratings, and Activity */}
            <div className="lg:col-span-2 space-y-6">
              {/* Quick Stats */}
              <div className="bg-black/80 p-4 sm:p-6 rounded-xl border border-yellow-400/20 hover:border-yellow-400/40 transition-all duration-300">
                <h2 className="text-lg sm:text-xl font-semibold text-white flex items-center gap-3 mb-4">
                  <FaBuilding className="text-yellow-400 w-5 h-5" />
                  Quick Stats
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { icon: FaBuilding, label: "Total Clients", value: 45 },
                    { icon: FaCalendar, label: "Years Active", value: 3 },
                    { icon: FaList, label: "Active Listings", value: 12 },
                  ].map((stat, index) => (
                    <div key={index} className="p-3 sm:p-4 rounded-lg bg-black/90 border border-yellow-400/20">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-yellow-400/10 flex items-center justify-center">
                          <stat.icon className="w-5 h-5 text-yellow-400" />
                </div>
                <div>
                          <p className="text-xs sm:text-sm text-gray-200">{stat.label}</p>
                          <p className="text-lg sm:text-xl font-semibold text-white">{stat.value}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Ratings and Reviews */}
              <div className="bg-black/80 p-4 sm:p-6 rounded-xl border border-yellow-400/20 hover:border-yellow-400/40 transition-all duration-300">
                <h2 className="text-lg sm:text-xl font-semibold text-white flex items-center gap-3 mb-4">
                  <FaStar className="text-yellow-400 w-5 h-5" />
                  Ratings & Reviews
                </h2>
                <div className="space-y-4">
                  {[
                    { rating: 4.5, comment: "Great service and quick responses!", reviewer: "John D.", date: "May 20, 2025" },
                    { rating: 4.0, comment: "Helpful agent, smooth transaction.", reviewer: "Sarah K.", date: "May 18, 2025" },
                  ].map((review, index) => (
                    <div key={index} className="bg-black/90 p-3 sm:p-4 rounded-lg border border-yellow-400/20">
                      <div className="flex items-center gap-3">
                        <div className="flex-shrink-0">
                          <div className="w-10 h-10 rounded-full bg-yellow-400/10 flex items-center justify-center text-yellow-400">
                            {review.reviewer[0].toUpperCase()}
                          </div>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium text-white text-sm sm:text-base">{review.reviewer}</h4>
                            <span className="text-gray-200 text-xs sm:text-sm">{review.date}</span>
                          </div>
                          <div className="flex items-center gap-1 mt-1">
                            {Array(5)
                              .fill()
                              .map((_, i) => (
                                <FaStar
                                  key={i}
                                  className={`w-4 h-4 ${i < Math.floor(review.rating) ? "text-yellow-400" : "text-gray-200"}`}
                                />
                              ))}
                            <span className="text-xs sm:text-sm text-gray-200 ml-2">{review.rating}/5</span>
                          </div>
                          <p className="text-sm sm:text-base text-gray-200 mt-2">{review.comment}</p>
          </div>
        </div>
                </div>
                  ))}
            </div>
          </div>

          {/* Recent Activity */}
              <div className="bg-black/80 p-4 sm:p-6 rounded-xl border border-yellow-400/20 hover:border-yellow-400/40 transition-all duration-300">
                <h2 className="text-lg sm:text-xl font-semibold text-white flex items-center gap-3 mb-4">
                  <FaRegClipboard className="text-yellow-400 w-5 h-5" />
              Recent Activity
            </h2>
            <div className="space-y-4">
              {[
                    { action: "New Listing Added", description: "2-Bedroom Apartment in Lagos", date: "2 hours ago", type: "add" },
                    { action: "Property Updated", description: "3-Bedroom House in Victoria Island", date: "5 hours ago", type: "update" },
                    { action: "Marked Unavailable", description: "1-Bedroom Apartment in Ikeja", date: "1 day ago", type: "remove" },
              ].map((activity, index) => (
                    <div key={index} className="bg-black/90 p-3 sm:p-4 rounded-lg border border-yellow-400/20">
                      <div className="flex items-center gap-3 sm:gap-4">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          activity.type === "add" ? "bg-yellow-400/10 text-yellow-400 border border-yellow-400/20" :
                          activity.type === "update" ? "bg-yellow-400/10 text-yellow-400 border border-yellow-400/20" :
                          "bg-yellow-400/10 text-yellow-400 border border-yellow-400/20"
                  }`}>
                    <FaCalendar className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <h4 className="font-medium text-white text-sm sm:text-base">{activity.action}</h4>
                            <span className="text-gray-200 text-xs sm:text-sm">{activity.date}</span>
                          </div>
                          <p className="text-sm sm:text-base text-gray-200 mt-1">{activity.description}</p>
                    </div>
        </div>
      </div>
              ))}
        </div>
      </div>
        </div>
      </div>
    </div>
      </div>
    </main>
  );
}