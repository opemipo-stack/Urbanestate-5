import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";

export default function Navbar({ isLoggedIn = false, user = null, logout }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(isLoggedIn);
  const navigate = useNavigate();
  const location = useLocation();

  const userRole = localStorage.getItem("userRole") || "user";
  const isAgentDashboard = location.pathname.startsWith("/agent-dashboard");
  const dashboardRoute =
    userRole === "admin"
      ? "/admin-dashboard"
      : userRole === "Agent"
      ? "/agent-dashboard"
      : "/dashboard";

  const agentNavigationItems = [
    { id: "overview", label: "Overview", path: "/agent-dashboard" },
    { id: "profile", label: "Profile", path: "/agent-dashboard/profile" },
    {
      id: "createListing",
      label: "Create Listing",
      path: "/agent-dashboard/create-listing",
    },
    {
      id: "availableApartments",
      label: "Available Apartments",
      path: "/agent-dashboard/available-apartments",
    },
    {
      id: "unavailableApartments",
      label: "Unavailable Apartments",
      path: "/agent-dashboard/unavailable-apartments",
    },
  ];

  const userNavigationItems = [
    { id: "profile", label: "Profile" },
    { id: "booked", label: "Booked Apartments" },
    {
      id: "available",
      label: "Available Apartments",
      path: "/public-available-apartments",
    },
  ];

  useEffect(() => {
    const syncUser = () => {
      const storedUser = localStorage.getItem("currentUser");
      const hasAgentToken = localStorage.getItem("agentToken");
      const hasAdminToken = localStorage.getItem("adminToken");
      const userRole = localStorage.getItem("userRole");

      if (storedUser) {
        setCurrentUser(JSON.parse(storedUser));
        setIsAuthenticated(true);
      } else if (hasAgentToken || hasAdminToken) {
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(isLoggedIn);
      }
    };

    // Run once on mount
    syncUser();

    // Listen for login state changes
    const handleLoginStateChange = () => {
      syncUser();
    };

    // Add event listeners
    window.addEventListener("userLoggedIn", handleLoginStateChange);
    window.addEventListener("userUpdated", handleLoginStateChange);
    window.addEventListener("storage", handleLoginStateChange); // Listen for localStorage changes

    // Clean up listeners on unmount
    return () => {
      window.removeEventListener("userLoggedIn", handleLoginStateChange);
      window.removeEventListener("userUpdated", handleLoginStateChange);
      window.removeEventListener("storage", handleLoginStateChange);
    };
  }, [isLoggedIn]);

  // Add a new effect to handle immediate login state changes
  useEffect(() => {
    const checkAuthState = () => {
      const hasAgentToken = localStorage.getItem("agentToken");
      const hasAdminToken = localStorage.getItem("adminToken");
      const storedUser = localStorage.getItem("currentUser");

      if (hasAgentToken || hasAdminToken || storedUser) {
        setIsAuthenticated(true);
      }
    };

    // Check auth state every 500ms for the first 2 seconds after mount
    const interval = setInterval(checkAuthState, 500);
    setTimeout(() => clearInterval(interval), 2000);

    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    if (logout) {
      logout();
    }
    localStorage.removeItem("userRole");
    localStorage.removeItem("agentToken");
    localStorage.removeItem("adminToken");
    localStorage.removeItem("agentId");
    localStorage.removeItem("currentUser");

    setCurrentUser(null);
    setIsAuthenticated(false);
    setIsDropdownOpen(false);
    setIsOpen(false);

    toast.success("Logged out successfully!");
    setTimeout(() => {
      navigate("/");
    }, 1500);
  };

  const getUserInfo = () => {
    if (!isAuthenticated && !currentUser)
      return { displayName: "User", avatar: null };

    if (userRole === "admin") {
      return {
        displayName: "Admin",
        avatar: "https://mdbcdn.b-cdn.net/img/Photos/Avatars/img (31).webp",
      };
    } else if (userRole === "Agent") {
      return {
        displayName: currentUser?.username || "Agent",
        avatar:
          currentUser?.avatar ||
          "https://mdbcdn.b-cdn.net/img/Photos/Avatars/img (32).webp",
      };
    } else {
      return {
        displayName: user?.username || currentUser?.username || "User",
        avatar:
          user?.avatar ||
          currentUser?.avatar ||
          "https://mdbcdn.b-cdn.net/img/Photos/Avatars/img (33).webp",
      };
    }
  };

  const { displayName, avatar } = getUserInfo();

  const renderMobileMenuItems = () => {
    if (isAgentDashboard) {
      return (
        <div className="space-y-2">
          {agentNavigationItems.map((item) => (
            <Link
              key={item.id}
              to={item.path}
              className="block px-3 py-2 text-gray-200 hover:bg-gray-700/50 hover:text-white rounded-md transition-all duration-300 text-left text-sm font-medium"
              onClick={() => setIsOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <button
            onClick={handleLogout}
            className="w-full px-3 py-2 text-red-400 hover:bg-red-600/30 hover:text-red-300 rounded-md transition-all duration-300 text-left text-sm font-medium mt-2"
          >
            Logout
          </button>
        </div>
      );
    }

    if (location.pathname === "/dashboard" && userRole === "user") {
      return (
        <div className="space-y-2">
          {userNavigationItems.map((item) =>
            item.path ? (
              <Link
                key={item.id}
                to={item.path}
                className="block w-full px-3 py-2 text-gray-200 hover:bg-gray-700/50 hover:text-white rounded-md transition-all duration-300 text-left text-sm font-medium"
                onClick={() => setIsOpen(false)}
              >
                {item.label}
              </Link>
            ) : (
              <button
                key={item.id}
                onClick={() => {
                  window.dispatchEvent(
                    new CustomEvent("userNavigation", { detail: item.id })
                  );
                  setIsOpen(false);
                }}
                className="w-full px-3 py-2 text-gray-200 hover:bg-gray-700/50 hover:text-white rounded-md transition-all duration-300 text-left text-sm font-medium"
              >
                {item.label}
              </button>
            )
          )}
          <button
            onClick={handleLogout}
            className="w-full px-3 py-2 text-red-400 hover:bg-red-600/30 hover:text-red-300 rounded-md transition-all duration-300 text-left text-sm font-medium mt-2"
          >
            Logout
          </button>
        </div>
      );
    }

    return (
      <div className="space-y-2">
        <Link
          to="/"
          className="block px-3 py-2 text-gray-200 hover:bg-gray-700/50 hover:text-white rounded-md transition-all duration-300 text-sm font-medium"
          onClick={() => setIsOpen(false)}
        >
          Home
        </Link>
        <Link
          to="/about-us"
          className="block px-3 py-2 text-gray-200 hover:bg-gray-700/50 hover:text-white rounded-md transition-all duration-300 text-sm font-medium"
          onClick={() => setIsOpen(false)}
        >
          About Us
        </Link>
        <Link
          to="/public-available-apartments"
          className="block px-3 py-2 text-gray-200 hover:bg-gray-700/50 hover:text-white rounded-md transition-all duration-300 text-sm font-medium"
          onClick={() => setIsOpen(false)}
        >
          Available Apartments
        </Link>
        {isAuthenticated ? (
          <>
            <Link
              to={dashboardRoute}
              className="block px-3 py-2 text-gray-200 hover:bg-gray-700/50 hover:text-white rounded-md transition-all duration-300 text-sm font-medium"
              onClick={() => setIsOpen(false)}
            >
              Dashboard
            </Link>
            <button
              onClick={() => {
                handleLogout();
                setIsOpen(false);
              }}
              className="w-full px-3 py-2 text-red-400 hover:bg-red-600/30 hover:text-red-300 rounded-md transition-all duration-300 text-left text-sm font-medium"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className="block px-3 py-2 text-gray-200 hover:bg-gray-700/50 hover:text-white rounded-md transition-all duration-300 text-sm font-medium"
              onClick={() => setIsOpen(false)}
            >
              Login
            </Link>
            <Link
              to="/signup"
              className="block px-3 py-2 bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 text-black font-semibold rounded-md transition-all duration-300 text-sm shadow-md hover:from-yellow-500 hover:to-yellow-400 hover:shadow-yellow-400/30 border border-yellow-400/40"
              onClick={() => setIsOpen(false)}
            >
              Sign Up
            </Link>
          </>
        )}
      </div>
    );
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-gradient-to-r from-black via-black/90 to-black/80 backdrop-blur-xl border-b border-gray-700/50 shadow-sm">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14">
          {/* Logo */}
          <Link
            to="/"
            className="text-2xl font-extrabold bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 bg-clip-text text-transparent hover:scale-105 transition-transform duration-300 drop-shadow-[0_2px_8px_rgba(255,221,51,0.15)]"
          >
            UrbanEstate
          </Link>

          {/* Desktop Navigation */}
          {!isAgentDashboard && (
            <div className="hidden md:flex items-center space-x-6">
              <Link
                to="/"
                className={`relative text-gray-300 hover:text-yellow-400 transition-colors duration-300 text-sm font-semibold ${
                  location.pathname === "/home"
                    ? "text-yellow-400 after:absolute after:bottom-[-0.3rem] after:left-0 after:w-full after:h-[2px] after:bg-gradient-to-r after:from-yellow-400 after:to-yellow-600"
                    : ""
                }`}
              >
                Home
                <span className="absolute bottom-[-0.3rem] left-0 w-0 h-[2px] bg-gradient-to-r from-yellow-400 to-yellow-600 transition-all duration-300 group-hover:w-full"></span>
              </Link>
              <Link
                to="/about"
                className={`relative text-gray-300 hover:text-yellow-400 transition-colors duration-300 text-sm font-semibold ${
                  location.pathname === "/about-us"
                    ? "text-yellow-400 after:absolute after:bottom-[-0.3rem] after:left-0 after:w-full after:h-[2px] after:bg-gradient-to-r after:from-yellow-400 after:to-yellow-600"
                    : ""
                }`}
              >
                About Us
                <span className="absolute bottom-[-0.3rem] left-0 w-0 h-[2px] bg-gradient-to-r from-yellow-400 to-yellow-600 transition-all duration-300 group-hover:w-full"></span>
              </Link>
              <Link
                to="/public-available-apartments"
                className={`relative text-gray-300 hover:text-yellow-400 transition-colors duration-300 text-sm font-semibold ${
                  location.pathname === "/available-apartments"
                    ? "text-yellow-400 after:absolute after:bottom-[-0.3rem] after:left-0 after:w-full after:h-[2px] after:bg-gradient-to-r after:from-yellow-400 after:to-yellow-600"
                    : ""
                }`}
              >
                Available Apartments
                <span className="absolute bottom-[-0.3rem] left-0 w-0 h-[2px] bg-gradient-to-r from-yellow-400 to-yellow-600 transition-all duration-300 group-hover:w-full"></span>
              </Link>
            </div>
          )}

          {/* Auth Buttons / User Menu */}
          <div className="hidden md:flex items-center space-x-3">
            {isAuthenticated || (isAgentDashboard && userRole === "Agent") ? (
              <div className="relative group">
                <button
                  onClick={() => {
                    console.log(
                      "Dropdown button clicked, isAuthenticated:",
                      isAuthenticated,
                      "isDropdownOpen:",
                      isDropdownOpen
                    );
                    setIsDropdownOpen(!isDropdownOpen);
                  }}
                  className="flex items-center space-x-2 text-gray-300 hover:text-yellow-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-yellow-400/50 rounded-md p-1 hover:bg-yellow-400/10"
                >
                  <img
                    src={avatar}
                    alt="User Avatar"
                    className="w-7 h-7 rounded-full border border-gray-600/30 object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="text-sm font-medium">{displayName}</span>
                  <svg
                    className={`w-4 h-4 transition-transform duration-300 ${
                      isDropdownOpen ? "rotate-180" : ""
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>

                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-black/95 backdrop-blur-xl border border-yellow-400/30 rounded-lg shadow-lg shadow-yellow-400/10 z-50 animate-fade-in">
                    <Link
                      to={dashboardRoute}
                      className="block px-3 py-2 text-gray-300 hover:text-yellow-400 hover:bg-yellow-400/10 rounded-t-lg transition-all duration-300 text-sm font-medium"
                      onClick={() => setIsDropdownOpen(false)}
                    >
                      Dashboard
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-3 py-2 text-red-400 hover:bg-red-600/30 hover:text-red-300 rounded-b-lg transition-all duration-300 text-sm font-medium"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-gray-300 hover:text-yellow-400 transition-colors duration-300 text-sm font-medium px-3 py-1 rounded-md hover:bg-yellow-400/10"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-1.5 bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 text-black font-semibold rounded-md transition-all duration-300 text-sm shadow-md hover:from-yellow-500 hover:to-yellow-400 hover:shadow-yellow-400/30 transform hover:scale-105 border border-yellow-400/40 focus:ring-2 focus:ring-yellow-400/40"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-1 text-gray-300 hover:text-white hover:bg-gray-700/50 rounded-md transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-gray-600/50"
          >
            <span className="sr-only">Open menu</span>
            {isOpen ? (
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile menu */}
        {isOpen && (
          <div className="md:hidden border-t border-gray-700/50 transform transition-all duration-300 animate-slide-down">
            <div className="px-4 pt-4 pb-6 space-y-2 bg-black/95 backdrop-blur-xl">
              {renderMobileMenuItems()}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
