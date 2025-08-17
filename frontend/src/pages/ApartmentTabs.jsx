import React from "react";
import { NavLink } from "react-router-dom";

export default function ApartmentTabs() {
  return (
    <div className="tabs flex space-x-4 mb-6">
      <NavLink
        to="available"
        className={({ isActive }) =>
          `px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
            isActive
              ? "bg-gradient-to-r from-[#6366F1]/20 to-transparent border border-[#6366F1]/20 text-[#6366F1] shadow-lg"
              : "text-[#9CA3AF] hover:bg-white/5 hover:text-[#F9FAFB]"
          }`
        }
      >
        Available Apartments
      </NavLink>
      <NavLink
        to="unavailable"
        className={({ isActive }) =>
          `px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
            isActive
              ? "bg-gradient-to-r from-[#6366F1]/20 to-transparent border border-[#6366F1]/20 text-[#6366F1] shadow-lg"
              : "text-[#9CA3AF] hover:bg-white/5 hover:text-[#F9FAFB]"
          }`
        }
      >
        Unavailable Apartments
      </NavLink>
    </div>
  );
}