import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import HomePage from "./pages/HomePage";
import About from "./pages/About";
import UserDashboard from "./pages/UserDashboard";
import AgentDashboard from "./pages/AgentDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Listing from "./pages/Listing";
import Navbar from "./components/Navbar";
import SigninUser from "./pages/SigninUser";
import SignupUser from "./pages/SignupUser";
import SigninAgent from "./pages/SigninAgent";
import SignupAgent from "./pages/SignupAgent";
import AdminSignup from "./pages/AdminSignup";
import AdminSignin from "./pages/AdminSignin";
import Apartment from "./pages/Apartment";
import PrivateRoute from "./components/PrivateRoute";
import UpdateListing from "./pages/UpdateListing";
import DashboardHome from "./pages/DashboardHome";
import ManageAgents from "./components/ManageAgents";
import ViewApartments from "./components/ViewApartments";
import BookingHistory from "./components/BookingHistory";
import { Toaster } from "react-hot-toast";
import Messages from "./components/Messages";
import Reports from "./components/Reports";
import AvailableApartment from "./pages/AvailableApartment";
import UserAgentSignin from './pages/UserAgentSignin';
import AuthPage from "./pages/AuthPage";
import AuthPageSignup from "./pages/AuthPageSignup";
import PublicAvailableApartments from "./pages/PublicAvailableApartments";
import NotFoundPage from "./pages/NotFoundPage";
import AgentOverview from "./pages/AgentOverview";
import Profile from "./pages/Profile";
import CreateListing from "./pages/CreateListing";
import UnavailableApartment from "./pages/UnavailableApartment";

function App() {
  return (
    <div>
      {/* Global Toast notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#18130A",
            color: "#FFD600",
            border: "1px solid #FFD600",
            fontWeight: 600,
            fontSize: "1rem",
            borderRadius: "12px",
            boxShadow: "0 4px 24px 0 #FFD60022",
            padding: "16px",
          },
          iconTheme: {
            primary: "#FFD600",
            secondary: "#18130A",
          },
          success: {
            style: {
              background: "#18130A",
              color: "#FFD600",
              border: "1px solid #FFD600",
            },
          },
          error: {
            style: {
              background: "#18130A",
              color: "#FFD600",
              border: "1px solid #FFD600",
            },
          },
        }}
      />
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<About />} />
          <Route path="/dashboard" element={<UserDashboard />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/signin" element={<SigninUser />} />
          <Route path="/signup" element={<AuthPageSignup />} />
          <Route path="/signin-agent" element={<SigninAgent />} />
          <Route path="/signup-agent" element={<SignupAgent />} />
          <Route path="/admin-signup" element={<AdminSignup />} />
          <Route path="/admin-signin" element={<AdminSignin />} />
          <Route path="/listing/:listingId" element={<Listing />} />
          <Route path="/public-available-apartments" element={<PublicAvailableApartments />} />
          <Route path="/available-apartments" element={<AvailableApartment />} />
          <Route path="/available-apartments" element={<AvailableApartment />} />
          <Route path="/apartment" element={<Apartment />} />
          <Route path="/login" element={<UserAgentSignin />} />
          <Route element={<PrivateRoute />}>
            <Route path="/agent-dashboard/*" element={<AgentDashboard />}>
              <Route index element={<AgentOverview />} />
              <Route path="profile" element={<Profile />} />
              <Route path="create-listing" element={<CreateListing />} />
              <Route path="available-apartments" element={<AvailableApartment />} />
              <Route path="unavailable-apartments" element={<UnavailableApartment />} />
            </Route>
            <Route path="/admin-dashboard/*" element={<AdminDashboard />}>
              <Route index element={<DashboardHome />} />
              <Route path="agents" element={<ManageAgents />} />
              <Route path="apartments" element={<ViewApartments />} />
              <Route path="bookings" element={<BookingHistory />} />
              <Route path="messages" element={<Messages />} />
              <Route path="reports" element={<Reports />} />
            </Route>
            <Route path="/update-listing/:listingId" element={<UpdateListing />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;