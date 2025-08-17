import React, { useState, useEffect } from "react";
import { useNavigate, Link, Outlet, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import Profile from "./Profile";
import CreateListing from "./CreateListing";
import AvailableApartment from "./AvailableApartment";
import UnavailableApartment from "./UnavailableApartment";
import AgentOverview from "./AgentOverview";
import {
  FaUser,
  FaPlus,
  FaList,
  FaEyeSlash,
  FaSignOutAlt,
  FaChartLine,
  FaTachometerAlt,
  FaUserCircle,
  FaBars,
  FaTimes,
} from "react-icons/fa";

export default function AgentDashboard() {
  const [agentData, setAgentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Fetch agent data
  useEffect(() => {
    const fetchAgentData = async () => {
      const agentToken = localStorage.getItem("agentToken");

      if (!agentToken) {
        navigate("/login");
        toast.error("You must sign in first");
        return;
      }

      try {
        const response = await fetch(
          `${import.meta.env.VITE_BACKEND_URL}/api/agent/profile`,
          {
            headers: {
              Authorization: `Bearer ${agentToken}`,
            },
          }
        );

        const data = await response.json();

        if (data.success) {
          setAgentData(data.agent);
          localStorage.setItem("currentUser", JSON.stringify(data.agent));
        } else {
          toast.error(data.message);
          navigate("/login");
        }
      } catch (error) {
        console.error("Error fetching agent data:", error);
        toast.error("Something went wrong!");
        navigate("/login");
      } finally {
        setLoading(false);
      }
    };

    fetchAgentData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("agentToken");
    localStorage.removeItem("currentUser");
    localStorage.removeItem("agentId");
    localStorage.removeItem("userRole");
    navigate("/");
    toast.success("Logged out successfully");
  };

  const navigationItems = [
    { id: "overview", path: "/agent-dashboard", label: "Overview", icon: FaChartLine },
    { id: "profile", path: "/agent-dashboard/profile", label: "Profile", icon: FaUserCircle },
    { id: "createListing", path: "/agent-dashboard/create-listing", label: "Create", icon: FaPlus },
    { id: "availableApartments", path: "/agent-dashboard/available-apartments", label: "Available", icon: FaList },
    { id: "unavailableApartments", path: "/agent-dashboard/unavailable-apartments", label: "Unavailable", icon: FaEyeSlash },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gradient-to-br from-[#030712] via-[#0F172A] to-[#1E293B]">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-[#D4AF37]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#030712] text-white relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-[0.02] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
      <div className="absolute inset-0 bg-gradient-to-br from-[#D4AF37]/[0.03] via-transparent to-[#F0B341]/[0.03] animate-gradient" />

      <div className="flex flex-col min-h-screen pt-16">
        {" "}
        {/* Padding for 64px navbar */}
        <div className="flex flex-1">
          {/* Sidebar */}
          <aside
            className={`fixed left-0 w-64 lg:w-72 bg-[#04060b] border-r border-white/5 shadow-md transform lg:transform-none transition-transform duration-300 z-30 top-16 bottom-0 ${
              isMobileMenuOpen
                ? "translate-x-0"
                : "-translate-x-full lg:translate-x-0"
            }`}
          >
            <div className="flex items-center justify-between p-6 border-b border-white/5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#D4AF37] to-[#F0B341] flex items-center justify-center">
                  <FaUserCircle className="w-6 h-6 text-[#030712]" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold bg-gradient-to-r from-[#D4AF37] to-[#F0B341] bg-clip-text text-transparent">
                    Agent Portal
                  </h2>
                  <p className="text-sm text-[#9CA3AF] mt-1">
                    Welcome, {agentData?.username || "Agent"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="lg:hidden text-[#D4AF37] hover:text-[#F0B341] transition-colors duration-300"
              >
                <FaTimes className="w-6 h-6" />
              </button>
            </div>

            <nav className="mt-6">
              <div className="px-4 space-y-2">
                {navigationItems.map((item) => (
                  <Link
                    key={item.id}
                    to={item.path}
                    className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-all duration-300 ${
                      location.pathname === item.path
                        ? "bg-gradient-to-r from-[#D4AF37]/30 to-transparent border border-[#D4AF37]/30 text-[#D4AF37] shadow-md shadow-[#D4AF37]/10"
                        : "text-[#9CA3AF] hover:bg-white/5 hover:text-[#F9FAFB] hover:shadow-md hover:shadow-[#D4AF37]/5"
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </Link>
                ))}

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all duration-300 mt-8"
                >
                  <FaSignOutAlt className="w-5 h-5" />
                  <span>Logout</span>
                </button>
              </div>
            </nav>
          </aside>

          {/* Mobile Menu Overlay */}
          {isMobileMenuOpen && (
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm lg:hidden z-20"
              onClick={() => setIsMobileMenuOpen(false)}
            />
          )}

          {/* Main Content */}
          <main className="flex-1 p-4 sm:p-6 lg:ml-[16rem] xl:ml-[18rem] lg:p-8 overflow-y-auto">
            <div className="max-w-full mx-auto">
              <div className="bg-[#030712] rounded-2xl border border-white/5 transition-opacity duration-300 animate-fade-in">
                <div className="p-4 sm:p-6">
                  <Outlet />
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
