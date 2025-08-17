import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate, Link, useLocation } from "react-router-dom";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { FaMapMarkerAlt, FaShare, FaBed, FaBath, FaParking, FaChair, FaSpinner, FaUser, FaExclamationTriangle, FaHeart, FaRegHeart, FaInfoCircle, FaRuler, FaCalendarAlt, FaMoneyBillWave, FaShieldAlt, FaTags, FaArrowLeft, FaArrowRight, FaExpand, FaCompress, FaLock, FaTimes, FaUserFriends, FaChild, FaChevronRight, FaEnvelope, FaHome, FaStar } from "react-icons/fa";
import { toast, ToastContainer, Slide } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { PaystackButton } from "react-paystack";
import Footer from "../components/Footer";
import ReportAbuseModal from "./ReportAbuseModal";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

// Helper for consistent toast style
const toastOptions = {
  style: {
    background: '#18130A',
    color: '#F0B341',
    border: '1px solid #F0B341',
    fontWeight: 600,
    fontSize: '1rem',
    boxShadow: '0 4px 24px 0 #F0B34122',
    borderRadius: '12px',
    padding: '16px',
  },
  icon: false,
  progressStyle: { background: '#F0B341' },
  closeButton: false,
  transition: Slide,
};

export default function Listing() {
  const [listing, setListing] = useState(null);
  const [relatedListings, setRelatedListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [relatedLoading, setRelatedLoading] = useState(true);
  const [error, setError] = useState(false);
  const [relatedError, setRelatedError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false); // NEW
  const [description, setDescription] = useState("");
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [bookingDetails, setBookingDetails] = useState({
    fullName: "",
    checkInDate: "",
    checkOutDate: "",
    adults: "1",
    children: "0",
    additionalInfo: "",
    email: "",
    amount: 0,
  });
  const [isUpdatingAvailability, setIsUpdatingAvailability] = useState(false);
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);
  const [errors, setErrors] = useState({});
  const [isValidating, setIsValidating] = useState(false);
  const modalRef = useRef(null);
  
  const userRole = localStorage.getItem("userRole");
  const userToken = localStorage.getItem("userToken");
  const agentToken = localStorage.getItem("agentToken");
  const params = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const paystackPublicKey = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY;

  const sliderSettings = {
    dots: true,
    infinite: true,
    speed: 800,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 4000,
    fade: true,
    cssEase: 'cubic-bezier(0.4, 0, 0.2, 1)',
    nextArrow: <NextArrow />,
    prevArrow: <PrevArrow />,
    customPaging: (i) => (
      <div className="w-3 h-3 mx-0.5 rounded-full bg-white/50 hover:bg-[#F0B341] transition-all duration-300 border border-[#D4AF37]/60 shadow-sm" />
    )
  };

  function NextArrow(props) {
    const { onClick } = props;
    return (
      <button
        onClick={onClick}
        className="absolute right-6 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-[#030712]/70 hover:bg-[#030712]/90 transition-all duration-300 group hover:ring-2 hover:ring-[#F0B341]/40 shadow-md"
        aria-label="Next image"
      >
        <FaArrowRight className="text-[#F0B341] group-hover:scale-110 w-5 h-5" />
      </button>
    );
  }

  function PrevArrow(props) {
    const { onClick } = props;
    return (
      <button
        onClick={onClick}
        className="absolute left-6 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-[#030712]/70 hover:bg-[#030712]/90 transition-all duration-300 group hover:ring-2 hover:ring-[#F0B341]/40 shadow-md"
        aria-label="Previous image"
      >
        <FaArrowLeft className="text-[#F0B341] group-hover:scale-110 w-5 h-5" />
      </button>
    );
  }

  const getBreadcrumbs = () => {
    const listingName = listing ? (listing.name.length > 20 ? `${listing.name.slice(0, 17)}...` : listing.name) : "Listing";
    const from = location.state?.from;
    const userRole = localStorage.getItem("userRole");

    if (from === "booked-apartments") {
      return [
        { to: "/", label: "Home" },
        { to: "/dashboard", label: "My Booked Apartments" },
        { label: listingName, current: true }
      ];
    } else if (from === "user-dashboard") {
      return [
        { to: "/", label: "Home" },
        { to: "/dashboard", label: "Dashboard" },
        { label: listingName, current: true }
      ];
    } else if (from === "agent-listings" || (userRole === "Agent" && !from)) {
      return [
        { to: "/", label: "Home" },
        { to: "/agent-dashboard", label: "Agent Dashboard" },
        { to: "/agent-dashboard/available-apartments", label: "My Listings" },
        { label: listingName, current: true }
      ];
    } else if (from === "public-available-apartments" || !from) {
      return [
        { to: "/", label: "Home" },
        { to: "/public-available-apartments", label: "Available Apartments" },
        { label: listingName, current: true }
      ];
    } else {
      return [
        { to: "/", label: "Home" },
        { label: listingName, current: true }
      ];
    }
  };

  useEffect(() => {
    const fetchListing = async () => {
      try {
        if (!params.listingId) {
          console.error('No listing ID provided');
          setError(true);
          setLoading(false);
          return;
        }

        setLoading(true);
        const token = agentToken || userToken;
        const headers = {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` })
        };

        const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/listing/get/${params.listingId}`, {
          method: 'GET',
          headers: headers
        });
        
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        
        const data = await res.json();
        if (data.success === false) {
          throw new Error(data.message || 'Failed to load listing');
        }
        
        setListing(data);
        setLoading(false);
        setError(false);
      } catch (error) {
        console.error('Error fetching listing:', error);
        setError(error.message);
        setLoading(false);
        toast.error(error.message || "Failed to load listing details", toastOptions);
      }
    };

    const fetchRelatedListings = async () => {
      try {
        console.log("Starting to fetch related listings...");
        setRelatedLoading(true);
        
        const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/user/available-apartments?limit=4`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          }
        });

        console.log("API Response status:", res.status);
        
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }

        const data = await res.json();
        console.log("Raw API Response:", data);
        console.log("Response structure:", {
          success: data.success,
          hasData: !!data.data,
          dataType: Array.isArray(data.data) ? 'array' : typeof data.data,
          dataLength: Array.isArray(data.data) ? data.data.length : 'not an array'
        });

        if (!data.success) {
          throw new Error(data.message || 'Failed to load related listings');
        }

        // Filter out current listing and ensure we only show available apartments
        const availableListings = Array.isArray(data.data) ? data.data : [];
        console.log("Available listings before filtering:", availableListings.length);

        const filteredListings = availableListings
          .filter(item => {
            const isNotCurrent = item._id !== params.listingId;
            const isAvailable = item.availabilityStatus === "Available";
            console.log(`Listing ${item._id}: isNotCurrent=${isNotCurrent}, isAvailable=${isAvailable}`);
            return isNotCurrent && isAvailable;
          })
          .slice(0, 4);

        console.log("Final filtered listings:", filteredListings);
        setRelatedListings(filteredListings);
        setRelatedLoading(false);
        setRelatedError(false);
      } catch (error) {
        console.error('Error fetching related listings:', error);
        setRelatedError(error.message);
        setRelatedLoading(false);
        toast.error("Failed to load related listings", toastOptions);
      }
    };

    fetchListing();
    fetchRelatedListings();
  }, [params.listingId, agentToken, userToken]);

  // Add Paystack script loading
  useEffect(() => {
    const loadPaystackScript = async () => {
      try {
        console.log("Checking for existing Paystack script...");
        const script = document.querySelector('script[src="https://js.paystack.co/v1/inline.js"]');
        
        if (!script) {
          console.log("Paystack script not found, adding it...");
          const paystackScript = document.createElement('script');
          paystackScript.src = 'https://js.paystack.co/v1/inline.js';
          paystackScript.async = true;
          
          // Add load and error handlers
          paystackScript.onload = () => {
            console.log("Paystack script loaded successfully");
            // Verify PaystackPop is available
            if (typeof window.PaystackPop !== 'undefined') {
              console.log("PaystackPop is available");
            } else {
              console.error("PaystackPop not available after script load");
            }
          };
          
          paystackScript.onerror = (error) => {
            console.error("Error loading Paystack script:", error);
            toast.error("Failed to load payment system. Please refresh the page.", toastOptions);
          };
          
          document.body.appendChild(paystackScript);
        } else {
          console.log("Paystack script already exists");
          // Verify PaystackPop is available
          if (typeof window.PaystackPop !== 'undefined') {
            console.log("PaystackPop is available");
          } else {
            console.error("PaystackPop not available despite script presence");
            // Remove and reload the script
            script.remove();
            loadPaystackScript();
          }
        }
      } catch (error) {
        console.error("Error in Paystack script initialization:", error);
        toast.error("Failed to initialize payment system. Please refresh the page.", toastOptions);
      }
    };

    loadPaystackScript();
  }, []);

  const handleReportAbuse = async () => {
    if (!description.trim()) {
      toast.error("Please provide a description for the report.", toastOptions);
      return;
    }
    setIsSubmittingReport(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("userToken");
      if (!token) {
        toast.error("You must be logged in to submit a report.", toastOptions);
        setIsSubmittingReport(false);
        return;
      }
    const reportData = {
      apartmentId: listing._id,
        reportType: "complaint",
        description: description.trim(),
    };
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/user/send-report`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(reportData),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to submit the report", toastOptions);
      }
      setReportModalOpen(false); // Close the report modal
      setDescription(""); // Clear the description
      toast.success("Report submitted successfully!", toastOptions);
    } catch (error) {
      toast.error(error.message || "An error occurred while submitting the report.", toastOptions);
    } finally {
      setIsSubmittingReport(false);
    }
  };

  const handlePaymentInit = async () => {
    if (!listing) {
      toast.error("Listing data is not available", toastOptions);
      return;
    }

    let userEmail = "";
    try {
      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/user/profile`, {
        credentials: 'include',
      });
      if (res.ok) {
        const profileData = await res.json();
        userEmail = profileData.email;
      }
    } catch (error) {
      console.error("Error fetching user profile:", error);
    }

    // Set default dates (today and 30 days from today)
    const today = new Date();
    const thirtyDaysFromNow = new Date(today);
    thirtyDaysFromNow.setDate(today.getDate() + 30);

    const formatDateForInput = (date) => {
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    };

    setBookingDetails((prev) => ({
      ...prev,
      email: userEmail || "",
      checkInDate: formatDateForInput(today),
      checkOutDate: formatDateForInput(thirtyDaysFromNow),
      amount: listing.regularPrice
    }));

    setModalOpen(true);
    setCurrentStep(1);
  };

  const formatDateInput = (value) => {
    // Remove any non-digit characters
    const digits = value.replace(/\D/g, '');
    
    // Format as DD/MM/YYYY
    if (digits.length <= 2) return digits;
    if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
  };

  const validateDateInput = (value) => {
    if (!value) return true; // Allow empty value during typing
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(value)) return false;
    
    const [day, month, year] = value.split('/').map(num => parseInt(num, 10));
    
    // Check if numbers are valid
    if (isNaN(day) || isNaN(month) || isNaN(year)) return false;
    
    // Check ranges
    if (month < 1 || month > 12) return false;
    
    // Get last day of the month
    const lastDay = new Date(year, month, 0).getDate();
    if (day < 1 || day > lastDay) return false;
    
    const date = new Date(year, month - 1, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Check if date is valid and not in the past
    return date instanceof Date && !isNaN(date) && date >= today;
  };

  const validateStep1 = () => {
    const newErrors = {};
    
    // Validate full name
    if (!bookingDetails.fullName.trim()) {
      newErrors.fullName = "Full name is required";
      toast.error("Please enter your full name", toastOptions);
    }

    // Validate email
    if (!bookingDetails.email) {
      newErrors.email = "Email address is required";
      toast.error("Please enter your email address", toastOptions);
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(bookingDetails.email)) {
      newErrors.email = "Please enter a valid email address";
      toast.error("Please enter a valid email address", toastOptions);
    }

    // Validate dates
    const dateRegex = /^\d{2}\/\d{2}\/\d{4}$/;
    
    if (!bookingDetails.checkInDate) {
      newErrors.checkInDate = "Check-in date is required";
      toast.error("Please enter a check-in date", toastOptions);
    } else if (!dateRegex.test(bookingDetails.checkInDate)) {
      newErrors.checkInDate = "Please use DD/MM/YYYY format";
      toast.error("Please enter a valid check-in date", toastOptions);
    } else {
      // Only validate date logic if format is correct
      const [day, month, year] = bookingDetails.checkInDate.split('/').map(num => parseInt(num, 10));
      const checkIn = new Date(year, month - 1, day);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (isNaN(checkIn.getTime())) {
        newErrors.checkInDate = "Please enter a valid date";
        toast.error("Please enter a valid check-in date", toastOptions);
      } else if (checkIn < today) {
        newErrors.checkInDate = "Check-in date cannot be in the past";
        toast.error("Check-in date cannot be in the past", toastOptions);
      }
    }

    if (!bookingDetails.checkOutDate) {
      newErrors.checkOutDate = "Check-out date is required";
      toast.error("Please enter a check-out date", toastOptions);
    } else if (!dateRegex.test(bookingDetails.checkOutDate)) {
      newErrors.checkOutDate = "Please use DD/MM/YYYY format";
      toast.error("Please enter a valid check-out date", toastOptions);
    } else {
      // Only validate date logic if format is correct
      const [checkInDay, checkInMonth, checkInYear] = bookingDetails.checkInDate.split('/').map(num => parseInt(num, 10));
      const [checkOutDay, checkOutMonth, checkOutYear] = bookingDetails.checkOutDate.split('/').map(num => parseInt(num, 10));
      
      const checkIn = new Date(checkInYear, checkInMonth - 1, checkInDay);
      const checkOut = new Date(checkOutYear, checkOutMonth - 1, checkOutDay);

      if (isNaN(checkOut.getTime())) {
        newErrors.checkOutDate = "Please enter a valid date";
        toast.error("Please enter a valid check-out date", toastOptions);
      } else if (checkOut <= checkIn) {
        newErrors.checkOutDate = "Check-out date must be after check-in date";
        toast.error("Check-out date must be after check-in date", toastOptions);
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors = {};
    
    const adults = parseInt(bookingDetails.adults);
    if (!bookingDetails.adults || isNaN(adults) || adults < 1) {
      newErrors.adults = "At least one adult is required";
      toast.error("At least one adult is required", toastOptions);
    }

    const children = parseInt(bookingDetails.children);
    if (bookingDetails.children && (isNaN(children) || children < 0)) {
      newErrors.children = "Number of children cannot be negative";
      toast.error("Number of children cannot be negative", toastOptions);
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextStep = async (e) => {
    e.preventDefault();
    setIsValidating(true);

    try {
      if (currentStep === 1) {
        if (validateStep1()) {
          setCurrentStep(2);
        }
      } else if (currentStep === 2) {
        if (validateStep2()) {
          // Validate user is still logged in before proceeding to payment
          const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/user/profile`, {
            credentials: 'include',
          });

          if (!res.ok) {
            toast.error("Please sign in to proceed with payment", toastOptions);
            navigate('/signin-user', { state: { from: location.pathname } });
      return;
    }

          setCurrentStep(3);
        }
      }
    } catch (error) {
      console.error("Error during validation:", error);
      toast.error("An error occurred. Please try again.", toastOptions);
    } finally {
      setIsValidating(false);
    }
  };

  const handlePreviousStep = (e) => {
    e.preventDefault();
    setErrors({});
    if (currentStep === 2) {
      setCurrentStep(1);
    } else if (currentStep === 3) {
      setCurrentStep(2);
    }
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    console.log("Starting booking submission process...");
    
    if (!paystackPublicKey) {
      console.error("Missing Paystack public key");
      toast.error("Payment configuration error. Please try again later.", toastOptions);
      return;
    }

    if (!userToken) {
      console.log("No user token found, redirecting to sign in");
      toast.error("Please sign in to complete your booking", toastOptions);
      navigate('/signin-user', { state: { from: location.pathname } });
      return;
    }

    if (currentStep === 3) {
    setIsProcessingPayment(true);
      
      try {
        // First fetch fresh user data
        const userProfileRes = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/user/profile`, {
          credentials: 'include',
          headers: {
            'Authorization': `Bearer ${userToken}`,
          }
        });

        if (!userProfileRes.ok) {
          console.error("Failed to fetch user profile");
          toast.error("Please sign in again to complete your booking", toastOptions);
          navigate('/login', { state: { from: location.pathname } });
          return;
        }

        const userData = await userProfileRes.json();
        
        if (!userData || !userData._id) {
          console.error("Invalid user data received");
          toast.error("Please sign in again to complete your booking", toastOptions);
          navigate('/login', { state: { from: location.pathname } });
          return;
        }

        // Store the fresh user data
        localStorage.setItem('currentUser', JSON.stringify(userData));

        if (!listing || !listing.userRef || !listing.userRef._id) {
          console.error("Invalid listing or agent data");
          toast.error("Invalid listing data. Please try again later.", toastOptions);
          return;
        }

        // Generate a temporary transaction reference for the initial booking
        const tempTransactionRef = `temp_${Date.now()}_${Math.random().toString(36).substring(7)}`;

        // Convert DD/MM/YYYY to ISO date format
        const convertToISODate = (dateStr) => {
          const [day, month, year] = dateStr.split('/');
          return new Date(year, month - 1, day).toISOString();
        };

        // First create a pending booking
        console.log("Creating pending booking...");

        const currentDate = new Date();
        const bookingPayload = {
          listingId: listing._id,
          amount: listing.regularPrice,
          transactionRef: tempTransactionRef,
          paymentStatus: 'pending',
          date: currentDate.toISOString(), // Explicitly set the current date
          checkInDate: convertToISODate(bookingDetails.checkInDate),
          checkOutDate: convertToISODate(bookingDetails.checkOutDate),
          fullName: bookingDetails.fullName,
    email: bookingDetails.email,
          adults: parseInt(bookingDetails.adults) || 1,
          children: parseInt(bookingDetails.children) || 0,
          additionalInfo: bookingDetails.additionalInfo || ''
        };

        // Log the exact payload being sent
        console.log("Sending booking payload:", bookingPayload);

        const bookingRes = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/booking/create`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${userToken}`,
          },
          credentials: 'include',
          body: JSON.stringify(bookingPayload),
        });

        const bookingData = await bookingRes.json();
        console.log("Booking API Response:", bookingData);

        if (!bookingRes.ok) {
          console.error("Booking creation failed:", bookingData);
          throw new Error(bookingData.message || bookingData.error || "Failed to create booking", toastOptions);
        }

        console.log("Pending booking created:", bookingData);

        // Then initialize payment with the booking ID
        const paymentData = {
          amount: listing.regularPrice,
          userId: userData._id,
          agentId: listing.userRef._id,
          email: bookingDetails.email,
          bookingId: bookingData.booking._id
        };

        console.log("Initializing payment with data:", paymentData);

        const initializePaymentRes = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/payment/initialize`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${userToken}`,
          },
          credentials: 'include',
          body: JSON.stringify(paymentData),
        });

        if (!initializePaymentRes.ok) {
          const errorData = await initializePaymentRes.json();
          console.error("Payment initialization failed:", errorData);
          throw new Error(errorData.message || errorData.error || 'Failed to initialize payment', toastOptions);
        }

        const initData = await initializePaymentRes.json();
        console.log("Payment initialized:", initData);

        if (!initData.success) {
          throw new Error(initData.message || 'Failed to initialize payment', toastOptions);
        }

        console.log("Initializing Paystack payment...");
        if (typeof window.PaystackPop === 'undefined') {
          console.error("PaystackPop not found:", window.PaystackPop);
          throw new Error('Paystack not initialized', toastOptions);
        }

        // Initialize payment with Paystack
        const handler = window.PaystackPop.setup({
          key: paystackPublicKey,
          email: bookingDetails.email,
          amount: listing.regularPrice * 100,
          currency: 'NGN',
          ref: initData.data.reference,
    metadata: {
            custom_fields: [
              {
                display_name: "Temporary Reference",
                variable_name: "tempTransactionRef",
                value: tempTransactionRef
              },
              {
                display_name: "Full Name",
                variable_name: "fullName",
                value: bookingDetails.fullName
              },
              {
                display_name: "Check-in Date",
                variable_name: "checkInDate",
                value: bookingDetails.checkInDate
              },
              {
                display_name: "Check-out Date",
                variable_name: "checkOutDate",
                value: bookingDetails.checkOutDate
              }
            ]
          },
          callback: (response) => {
            handlePaymentSuccess(response, initData.data.reference, tempTransactionRef, bookingData.booking._id);
          },
          onClose: () => {
            console.log("Payment window closed");
            setIsProcessingPayment(false);
          },
        });

        console.log("Opening Paystack payment modal...");
        handler.openIframe();
      } catch (error) {
        console.error('Payment initialization error:', error);
        toast.error(error.message || 'Failed to initialize payment. Please try again.', toastOptions);
        setIsProcessingPayment(false);
      }
    } else {
      console.log("Not on final step yet, current step:", currentStep);
    }
  };

  const handlePaymentSuccess = async (response, initializedReference, tempRef, bookingId) => {
    console.log("Payment success - Starting payment verification process", response);
    try {
      setIsProcessingPayment(true);
      
      // Verify the payment with the backend
      console.log("Verifying payment with backend using reference:", initializedReference);
      const verifyRes = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/payment/verify`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          'Authorization': `Bearer ${userToken}`,
          },
          credentials: 'include',
          body: JSON.stringify({
          reference: initializedReference,
          status: response.status,
          transaction: response.trans,
          tempTransactionRef: tempRef,
          bookingId: bookingId
          }),
        });

      if (!verifyRes.ok) {
        const errorData = await verifyRes.json();
        throw new Error(errorData.message || "Failed to verify payment", toastOptions);
      }

      const verifyData = await verifyRes.json();
      console.log("Payment verification response:", verifyData);

      if (verifyData.success) {
        // Update local listing state with the new availability status
        setListing(prevListing => ({
          ...prevListing,
            availabilityStatus: "Unavailable"
          }));
          
        // Reset all states
        setModalOpen(false);
        setBookingDetails({
          fullName: "",
          checkInDate: "",
          checkOutDate: "",
          adults: "1",
          children: "0",
          additionalInfo: "",
          email: "",
          amount: 0,
        });
        setCurrentStep(1);
        setErrors({});
        
        // Show success toast
        toast.success("🎉 Booking successful! Redirecting to your bookings...", toastOptions);
        
        // Navigate to dashboard booked tab after a short delay
        setTimeout(() => {
          navigate('/dashboard', { 
            state: { 
              activeTab: 'booked',
              bookingId: bookingId
            }
          });
        }, 1500);
        } else {
        throw new Error(verifyData.message || "Payment verification failed", toastOptions);
        }
      } catch (error) {
      console.error("Error in payment process:", error);
      toast.error(error.message || "Failed to process payment", toastOptions);
    } finally {
        setIsProcessingPayment(false);
      }
  };

  const renderPaystackButton = () => {
    if (!paystackPublicKey) {
      return (
        <div className="bg-red-900/30 text-red-400 border border-red-700/50 p-4 rounded-xl text-base">
          Payment configuration error. Please try again later.
        </div>
      );
    }
    if (!listing) return null;
      return (
        <button 
        onClick={handlePaymentInit}
        className="w-full sm:w-3/4 bg-gradient-to-r from-[#D4AF37] to-[#F0B341] hover:from-[#F0B341] hover:to-[#D4AF37] text-[#030712] py-4 px-8 rounded-xl font-semibold text-base transition-all duration-300 flex items-center justify-center gap-3 hover:scale-105 hover:ring-2 hover:ring-[#F0B341]/40 shadow-lg animate-pulse-slow"
        >
        <FaLock className="w-6 h-6" />
        Book Now - ₦{listing.regularPrice.toLocaleString()} per month
        </button>
      );
  };

  const handleEditListing = () => {
    if (!listing || !listing._id) {
      toast.error("Listing information not available", toastOptions);
      return;
    }
    navigate(`/update-listing/${listing._id}`, { state: { from: "agent-listings" } });
  };

  const handleToggleAvailability = async () => {
    if (!agentToken || !listing?._id) {
      toast.error("You must be logged in as an agent to update availability", toastOptions);
      return;
    }
    try {
      setIsUpdatingAvailability(true);
      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/agent/toggle-availability/${listing._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${agentToken}`,
          'Accept': 'application/json'
        },
        credentials: 'include'
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Failed to update availability', toastOptions);
      }
      const data = await res.json();
      setListing(prev => ({
        ...prev,
        availabilityStatus: prev.availabilityStatus === "Available" ? "Unavailable" : "Available"
      }));
      toast.success(`Listing marked as ${listing.availabilityStatus === "Available" ? "unavailable" : "available"}`, toastOptions);
    } catch (error) {
      console.error('Error updating availability:', error);
      toast.error(error.message || 'Failed to update availability status', toastOptions);
    } finally {
      setIsUpdatingAvailability(false);
    }
  };

  // Focus trap for modal
  useEffect(() => {
    if (showImageModal && modalRef.current) {
      const focusableElements = modalRef.current.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      const handleKeyDown = (e) => {
        if (e.key === 'Tab') {
          if (e.shiftKey && document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          } else if (!e.shiftKey && document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
        if (e.key === 'Escape') {
          setShowImageModal(false);
        }
      };

      document.addEventListener('keydown', handleKeyDown);
      firstElement?.focus();

      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [showImageModal]);

  const handleInputChange = (e, field) => {
    e.preventDefault();
    const value = e.target.value;
    setBookingDetails(prev => ({
      ...prev,
      [field]: value
    }));
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const BookingModalContent = () => (
    <div className="space-y-4 max-w-4xl w-full">
      <div className="relative mb-4">
        <h2 className="text-xl font-bold text-white">Book Your Stay</h2>
        <p className="text-[#D4AF37] text-sm">Complete your booking in 3 easy steps</p>
      </div>

      <div className="relative mb-6">
        <div className="absolute left-0 right-0 h-1 bg-[#2A2F3E] rounded-full">
          <div 
            className="absolute left-0 h-full bg-gradient-to-r from-[#D4AF37] to-[#F0B341] rounded-full transition-all duration-500"
            style={{ width: `${(currentStep / 3) * 100}%` }}
          />
        </div>
        <div className="flex justify-between">
          {[1, 2, 3].map((step) => (
            <div 
              key={step}
              className="w-8 h-8 rounded-full flex items-center justify-center relative m-2"
            >
              <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                currentStep >= step 
                  ? 'bg-[#F0B341] text-black' 
                  : 'bg-[#2A2F3E] text-[#D4AF37]'
              }`}>
                {step}
              </div>
              <div className="absolute -bottom-5 text-xs text-[#D4AF37]">
                {step === 1 ? 'Details' : step === 2 ? 'Guests' : 'Review'}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="col-span-1">
          <form onSubmit={handleNextStep}>
            {currentStep === 1 && (
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-semibold text-[#F9FAFB] mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <FaUser className="absolute left-3 top-1/2 -translate-y-1/2 text-[#D4AF37] w-4 h-4" />
                    <input
                      type="text"
                      value={bookingDetails.fullName}
                      onChange={(e) => handleInputChange(e, 'fullName')}
                      className="w-full px-10 py-2 rounded-lg bg-[#2A2F3E] text-[#F9FAFB] placeholder-[#9CA3AF] focus:outline-none focus:ring-1 focus:ring-[#D4AF37] border border-[#D4AF37]/40 text-sm"
                      placeholder="Enter your full name"
                    />
                  </div>
                  {errors.fullName && <p className="text-red-400 text-xs mt-1">{errors.fullName}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#F9FAFB] mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <FaEnvelope className="absolute left-3 top-1/2 -translate-y-1/2 text-[#D4AF37] w-4 h-4" />
                    <input
                      type="email"
                      value={bookingDetails.email}
                      onChange={(e) => handleInputChange(e, 'email')}
                      className="w-full px-10 py-2 rounded-lg bg-[#2A2F3E] text-[#F9FAFB] placeholder-[#9CA3AF] focus:outline-none focus:ring-1 focus:ring-[#D4AF37] border border-[#D4AF37]/40 text-sm"
                      placeholder="Enter your email address"
                    />
                  </div>
                  {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#F9FAFB] mb-1">
                    Check-in Date
                  </label>
                  <div className="relative flex items-center">
                    <FaCalendarAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-[#D4AF37] w-4 h-4" />
                    <DatePicker
                      selected={bookingDetails.checkInDate ? new Date(bookingDetails.checkInDate.split('/').reverse().join('-')) : null}
                      onChange={date => {
                        const day = String(date.getDate()).padStart(2, '0');
                        const month = String(date.getMonth() + 1).padStart(2, '0');
                        const year = date.getFullYear();
                        const formatted = `${day}/${month}/${year}`;
                        setBookingDetails(prev => ({ ...prev, checkInDate: formatted }));
                        // If check-out is before new check-in, update check-out to one month after check-in
                        const checkOutDate = new Date(date);
                        checkOutDate.setMonth(checkOutDate.getMonth() + 1);
                        const outDay = String(checkOutDate.getDate()).padStart(2, '0');
                        const outMonth = String(checkOutDate.getMonth() + 1).padStart(2, '0');
                        const outYear = checkOutDate.getFullYear();
                        const formattedOut = `${outDay}/${outMonth}/${outYear}`;
                        if (!bookingDetails.checkOutDate || new Date(bookingDetails.checkOutDate.split('/').reverse().join('-')) <= date) {
                          setBookingDetails(prev => ({ ...prev, checkOutDate: formattedOut }));
                        }
                      }}
                      minDate={new Date()}
                      dateFormat="dd/MM/yyyy"
                      className="w-full px-10 py-2 rounded-lg bg-[#2A2F3E] text-[#F9FAFB] placeholder-[#9CA3AF] focus:outline-none focus:ring-1 focus:ring-[#D4AF37] border border-[#D4AF37]/40 text-sm"
                      placeholderText="Select check-in date"
                      showPopperArrow={false}
                    />
                  </div>
                  {errors.checkInDate && <p className="text-red-400 text-xs mt-1">{errors.checkInDate}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#F9FAFB] mb-1">
                    Check-out Date
                  </label>
                  <div className="relative flex items-center">
                    <FaCalendarAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-[#D4AF37] w-4 h-4" />
                    <DatePicker
                      selected={bookingDetails.checkOutDate ? new Date(bookingDetails.checkOutDate.split('/').reverse().join('-')) : null}
                      onChange={date => {
                        const day = String(date.getDate()).padStart(2, '0');
                        const month = String(date.getMonth() + 1).padStart(2, '0');
                        const year = date.getFullYear();
                        const formatted = `${day}/${month}/${year}`;
                        setBookingDetails(prev => ({ ...prev, checkOutDate: formatted }));
                      }}
                      minDate={bookingDetails.checkInDate ? new Date(bookingDetails.checkInDate.split('/').reverse().join('-')) : new Date()}
                      dateFormat="dd/MM/yyyy"
                      className="w-full px-10 py-2 rounded-lg bg-[#2A2F3E] text-[#F9FAFB] placeholder-[#9CA3AF] focus:outline-none focus:ring-1 focus:ring-[#D4AF37] border border-[#D4AF37]/40 text-sm"
                      placeholderText="Select check-out date"
                      showPopperArrow={false}
                    />
                  </div>
                  {errors.checkOutDate && <p className="text-red-400 text-xs mt-1">{errors.checkOutDate}</p>}
                </div>

                <div className="flex gap-2 pt-4">
                  {currentStep > 1 && (
      <button
                      type="button"
                      onClick={handlePreviousStep}
                      className="flex-1 px-4 py-2 bg-[#2A2F3E] text-[#F9FAFB] rounded-lg text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2"
      >
                      <FaArrowLeft className="w-4 h-4" />
                      Previous
      </button>
                  )}

                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-[#D4AF37] to-[#F0B341] text-[#030712] rounded-lg text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2"
                  >
                    Next
                    <FaArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-semibold text-[#F9FAFB] mb-1">
                    Number of Adults
                  </label>
                  <div className="relative">
                    <FaUserFriends className="absolute left-3 top-1/2 -translate-y-1/2 text-[#D4AF37] w-4 h-4" />
                    <input
                      type="number"
                      min="1"
                      value={bookingDetails.adults}
                      onChange={(e) => setBookingDetails(prev => ({ ...prev, adults: e.target.value }))}
                      className="w-full px-10 py-2 rounded-lg bg-[#2A2F3E] text-[#F9FAFB] placeholder-[#9CA3AF] focus:outline-none focus:ring-1 focus:ring-[#D4AF37] border border-[#D4AF37]/40 text-sm"
                      placeholder="Number of adults"
                    />
                  </div>
                  {errors.adults && <p className="text-red-400 text-xs mt-1">{errors.adults}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#F9FAFB] mb-1">
                    Number of Children
                  </label>
                  <div className="relative">
                    <FaChild className="absolute left-3 top-1/2 -translate-y-1/2 text-[#D4AF37] w-4 h-4" />
                    <input
                      type="number"
                      min="0"
                      value={bookingDetails.children}
                      onChange={(e) => setBookingDetails(prev => ({ ...prev, children: e.target.value }))}
                      className="w-full px-10 py-2 rounded-lg bg-[#2A2F3E] text-[#F9FAFB] placeholder-[#9CA3AF] focus:outline-none focus:ring-1 focus:ring-[#D4AF37] border border-[#D4AF37]/40 text-sm"
                      placeholder="Number of children"
                    />
                  </div>
                  {errors.children && <p className="text-red-400 text-xs mt-1">{errors.children}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#F9FAFB] mb-1">
                    Additional Information
                  </label>
                  <textarea
                    value={bookingDetails.additionalInfo}
                    onChange={(e) => setBookingDetails(prev => ({ ...prev, additionalInfo: e.target.value }))}
                    className="w-full px-4 py-2 rounded-lg bg-[#2A2F3E] text-[#F9FAFB] placeholder-[#9CA3AF] focus:outline-none focus:ring-1 focus:ring-[#D4AF37] border border-[#D4AF37]/40 text-sm min-h-[80px]"
                    placeholder="Any special requests or additional information..."
                  />
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-3">
                <h3 className="text-base font-semibold text-[#F9FAFB]">Booking Summary</h3>
                <div className="bg-[#2A2F3E] p-3 rounded-lg space-y-2 border border-[#D4AF37]/40">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-[#9CA3AF]">Full Name:</span>
                      <span className="text-[#F9FAFB] ml-2">{bookingDetails.fullName}</span>
                    </div>
                    <div>
                      <span className="text-[#9CA3AF]">Email:</span>
                      <span className="text-[#F9FAFB] ml-2">{bookingDetails.email}</span>
                    </div>
                    <div>
                      <span className="text-[#9CA3AF]">Check-in:</span>
                      <span className="text-[#F9FAFB] ml-2">{bookingDetails.checkInDate}</span>
                    </div>
                    <div>
                      <span className="text-[#9CA3AF]">Check-out:</span>
                      <span className="text-[#F9FAFB] ml-2">{bookingDetails.checkOutDate}</span>
                    </div>
                    <div>
                      <span className="text-[#9CA3AF]">Adults:</span>
                      <span className="text-[#F9FAFB] ml-2">{bookingDetails.adults}</span>
                    </div>
                    <div>
                      <span className="text-[#9CA3AF]">Children:</span>
                      <span className="text-[#F9FAFB] ml-2">{bookingDetails.children}</span>
                    </div>
                  </div>
                  {bookingDetails.additionalInfo && (
                    <div className="pt-2 border-t border-[#3A3F4E] mt-2">
                      <span className="text-[#9CA3AF] text-sm block">Additional Info:</span>
                      <span className="text-[#F9FAFB] text-sm">{bookingDetails.additionalInfo}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-3 border-t border-[#3A3F4E] mt-3">
                    <span className="text-[#9CA3AF] font-semibold">Total Amount:</span>
                    <span className="text-[#F0B341] text-lg font-semibold">₦{listing.regularPrice.toLocaleString()} per month</span>
                  </div>
                </div>
              </div>
            )}
          </form>
        </div>

        <div className="col-span-1">
          <div className="bg-[#2A2F3E] rounded-lg p-4 border border-[#D4AF37]/40">
            <div className="aspect-video rounded-lg overflow-hidden mb-4">
              <img 
                src={listing.images[0]} 
                alt={listing.name}
                className="w-full h-full object-cover"
              />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">{listing.name}</h3>
            <div className="flex items-center gap-2 text-[#D4AF37] mb-4">
              <FaMapMarkerAlt className="w-4 h-4" />
              <span className="text-sm">{listing.address}</span>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-[#9CA3AF]">Price per month</span>
                <span className="text-[#F0B341] font-semibold">₦{listing.regularPrice.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#9CA3AF]">Bedrooms</span>
                <span className="text-white">{listing.bedrooms}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#9CA3AF]">Bathrooms</span>
                <span className="text-white">{listing.bathrooms}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#9CA3AF]">Furnished</span>
                <span className="text-white">{listing.furnished ? "Yes" : "No"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
  return (
      <div className="min-h-screen bg-[#030712] flex items-center justify-center">
        <div className="flex items-center gap-3 animate-fade-in">
          <FaSpinner className="animate-spin text-5xl text-[#F0B341]" />
          <span className="text-white/90 text-xl font-semibold">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#030712] flex items-center justify-center p-6">
        <div className="bg-red-900/20 rounded-xl border border-red-700/40 p-6 text-center max-w-md animate-fade-in shadow-lg">
          <FaExclamationTriangle className="text-red-400 text-5xl mx-auto mb-3" />
          <p className="text-red-400 text-xl mb-4">Failed to load listing</p>
          <Link
            to="/available-apartments"
            className="bg-[#F0B341] text-[#030712] px-6 py-3 rounded-xl hover:bg-[#D4AF37] transition-all duration-300 text-base font-semibold shadow-md hover:ring-2 hover:ring-[#F0B341]/40"
          >
            Back to Listings
          </Link>
        </div>
          </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen bg-[#030712] flex items-center justify-center p-6">
        <div className="bg-[#D4AF37]/10 rounded-xl border border-[#D4AF37]/30 p-6 text-center max-w-md animate-fade-in shadow-lg">
          <FaInfoCircle className="text-[#F0B341] text-5xl mx-auto mb-3" />
          <p className="text-[#F0B341] text-xl mb-4">Listing not found</p>
          <Link
            to="/available-apartments"
            className="bg-[#F0B341] text-[#030712] px-6 py-3 rounded-xl hover:bg-[#D4AF37] transition-all duration-300 text-base font-semibold shadow-md hover:ring-2 hover:ring-[#F0B341]/40"
          >
            Back to Listings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#030712] py-8 px-4 sm:px-8 lg:px-12 text-white relative overflow-hidden">
      {/* Toastify container for notifications */}
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
        toastStyle={{ background: '#18130A', color: '#F0B341', border: '1px solid #F0B341', fontWeight: 600, fontSize: '1rem', boxShadow: '0 4px 24px 0 #F0B34122', borderRadius: '12px', padding: '16px' }}
        bodyClassName="text-[#F0B341]"
        progressClassName="bg-[#F0B341]"
      />
      <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-[0.04] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))] pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-br from-[#D4AF37]/[0.06] via-transparent to-[#F0B341]/[0.06] animate-gradient pointer-events-none" />

      <div className="max-w-7xl mx-auto relative">
        {/* Breadcrumb Navigation - Moved outside carousel */}
        <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm" aria-label="Breadcrumb navigation">
            {getBreadcrumbs().map((crumb, index) => (
              <React.Fragment key={index}>
              {crumb.to ? (
                <Link
                  to={crumb.to}
                  className="px-3 py-1.5 bg-[#1A1F2E]/90 hover:bg-[#F0B341] text-[#F9FAFB] hover:text-[#030712] rounded-lg font-medium transition-all duration-300 hover:scale-105 hover:ring-2 hover:ring-[#F0B341]/40 shadow-sm backdrop-blur-sm flex items-center gap-2 group"
                >
                  {index === 0 && <FaHome className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />}
                  <span className="hidden sm:inline">{crumb.label}</span>
                  <span className="sm:hidden">
                    {index === 0 ? 'Home' : 
                     index === getBreadcrumbs().length - 2 ? 'Back' : 
                     crumb.label.length > 10 ? `${crumb.label.slice(0, 10)}...` : crumb.label}
                  </span>
                  </Link>
                ) : (
                <span
                  className="px-3 py-1.5 bg-[#F0B341] text-[#030712] rounded-lg font-medium shadow-sm flex items-center gap-2"
                  aria-current="page"
                >
                  <span className="hidden sm:inline">{crumb.label}</span>
                  <span className="sm:hidden">
                    {crumb.label.length > 15 ? `${crumb.label.slice(0, 15)}...` : crumb.label}
                  </span>
                </span>
              )}
              {index < getBreadcrumbs().length - 1 && (
                <FaChevronRight className="text-[#D4AF37] w-3.5 h-3.5 flex-shrink-0" />
                )}
              </React.Fragment>
            ))}
        </nav>

        <div className="bg-[#030712] rounded-3xl border border-white/10 overflow-hidden shadow-2xl animate-fade-in">
          <div className="relative h-[320px] sm:h-[450px] lg:h-[600px] overflow-hidden">
            <Slider {...sliderSettings} className="h-full shadow-lg">
              {listing.images.map((url, index) => (
                <div key={index} className="relative h-[320px] sm:h-[450px] lg:h-[600px]" onClick={() => {
                    setSelectedImage(url);
                    setShowImageModal(true);
                  }}>
                    <div
                    className="h-full bg-cover bg-center transition-transform duration-1000 hover:scale-105 cursor-zoom-in"
                      style={{ backgroundImage: `url(${url})` }}
                    />
                  <div className="absolute inset-0 bg-[#030712]/15 pointer-events-none" />
                  <div className="absolute bottom-3 left-3 bg-[#1A1F2E]/85 text-[#F9FAFB] px-3 py-1 rounded-lg text-sm font-semibold">
                    {index + 1}/{listing.images.length}
          </div>
        </div>
              ))}
            </Slider>

            <div className="absolute top-6 right-6 z-20 flex gap-3">
                <button
                  onClick={() => setIsWishlisted(!isWishlisted)}
                className="p-3 rounded-full bg-[#1A1F2E]/85 hover:bg-[#F0B341] transition-all duration-300 border border-[#D4AF37]/40 group hover:ring-2 hover:ring-[#F0B341]/40 shadow-sm"
                aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                >
                  {isWishlisted ? (
                    <FaHeart className="text-red-500 w-5 h-5 group-hover:scale-110 transition-transform" />
                  ) : (
                  <FaRegHeart className="text-[#F0B341] w-5 h-5 group-hover:scale-110 transition-transform" />
                  )}
                </button>
                <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                }}
                className="p-3 rounded-full bg-[#1A1F2E]/85 hover:bg-[#F0B341] transition-all duration-300 border border-[#D4AF37]/40 group hover:ring-2 hover:ring-[#F0B341]/40 shadow-sm"
                aria-label="Share listing"
                >
                <FaShare className="text-[#F0B341] w-5 h-5 group-hover:scale-110 transition-transform" />
                </button>
                <button
                  onClick={() => setShowImageModal(true)}
                className="p-3 rounded-full bg-[#1A1F2E]/85 hover:bg-[#F0B341] transition-all duration-300 border border-[#D4AF37]/40 group hover:ring-2 hover:ring-[#F0B341]/40 shadow-sm"
                aria-label="Expand image"
                >
                <FaExpand className="text-[#F0B341] w-5 h-5 group-hover:scale-110 transition-transform" />
                </button>
      </div>

            {copied && (
              <div className="absolute top-16 right-6 z-20 bg-[#F0B341] text-[#030712] px-3 py-1.5 rounded-lg text-sm font-semibold animate-fade-in">
                Link copied!
                </div>
            )}
            </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 p-6 sm:p-8">
              <div className="lg:col-span-2 space-y-8">
              <div className="space-y-4 animate-fade-in">
                <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
            <div className="flex-1">
                    <div className="flex items-center gap-2 mb-3">
                      <FaTags className="text-[#F0B341] w-6 h-6" />
                      <span className="text-sm font-bold text-[#F0B341] uppercase tracking-wider">
                        For Rent
                        </span>
                      </div>
                    <h1 className="text-3xl font-extrabold text-[#F9FAFB] leading-tight border-b-2 border-[#D4AF37]/50 pb-2">
                      {listing.name}
                    </h1>
                    <div className="flex items-center gap-2 text-[#D4AF37] mt-3">
                      <FaMapMarkerAlt className="w-5 h-5" />
                      <span className="text-base font-semibold">{listing.address}</span>
                      </div>
                    </div>
                    <div className="text-right">
                    <div className="inline-flex items-center gap-2 bg-gradient-to-r from-[#D4AF37] to-[#F0B341] text-[#030712] px-6 py-3 rounded-xl mb-2 shadow-md">
                      <FaMoneyBillWave className="w-6 h-6" />
                      <span className="text-2xl font-extrabold">
                          ₦{listing.regularPrice.toLocaleString()}
                      </span>
                      <span className="text-sm font-semibold">per month</span>
                        </div>
                </div>
                  </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <span className={`px-6 py-2 rounded-xl text-base font-semibold flex items-center gap-2 ${
                      listing.availabilityStatus === "Available"
                      ? "bg-green-900/50 text-green-400 border border-green-700/70"
                      : "bg-red-900/50 text-red-400 border border-red-700/70"
                  } shadow-sm`}>
                    <div className={`w-3 h-3 rounded-full ${
                        listing.availabilityStatus === "Available"
                          ? "bg-green-400"
                          : "bg-red-400"
                      }`} />
                      {listing.availabilityStatus}
                    </span>
                    {userRole !== "Agent" && listing.availabilityStatus === "Available" && (
                      <div className="flex-1">
                    <button
                      onClick={() => setModalOpen(true)}
                      className="w-full sm:w-3/4 bg-gradient-to-r from-[#D4AF37] to-[#F0B341] hover:from-[#F0B341] hover:to-[#D4AF37] text-[#030712] py-4 px-8 rounded-xl font-semibold text-base transition-all duration-300 flex items-center justify-center gap-3 hover:scale-105 hover:ring-2 hover:ring-[#F0B341]/40 shadow-lg animate-pulse-slow"
                    >
                      <FaLock className="w-6 h-6" />
                      Book Now - ₦{listing.regularPrice.toLocaleString()} per month
                    </button>
                  </div>
                )}
                  </div>
                </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-fade-in">
                  {[
                    { icon: FaBed, label: "Bedrooms", value: listing.bedrooms },
                    { icon: FaBath, label: "Bathrooms", value: listing.bathrooms },
                    { icon: FaParking, label: "Parking", value: listing.parking ? "Available" : "Not Available" },
                    { icon: FaChair, label: "Furnished", value: listing.furnished ? "Yes" : "No" },
                    { icon: FaRuler, label: "Square Ft", value: "1,200" }
                  ].map((feature, index) => (
                  <div key={index} className="bg-black p-4 rounded-xl border border-[#D4AF37]/40 hover:border-[#F0B341]/60 transition-all duration-300 group hover:scale-110 shadow-md">
                    <feature.icon className="text-[#F0B341] w-6 h-6 mb-2 group-hover:scale-110 transition-transform" />
                    <div className="text-sm text-[#D4AF37] font-semibold">{feature.label}</div>
                    <div className="text-base font-bold text-[#F9FAFB]">{feature.value}</div>
                    </div>
                  ))}
              </div>

              <div className="space-y-4 animate-fade-in">
                <h2 className="text-2xl font-bold text-[#F9FAFB] flex items-center gap-2">
                  <FaInfoCircle className="text-[#F0B341] w-6 h-6" />
                    Description
                  </h2>
                <p className="text-[#D4AF37] text-base leading-relaxed whitespace-pre-line bg-black p-6 rounded-xl border border-[#D4AF37]/30 shadow-md">
                    {listing.description}
                  </p>
                </div>

              <div className="space-y-4 animate-fade-in">
                <h2 className="text-2xl font-bold text-[#F9FAFB] flex items-center gap-2">
                  <FaMapMarkerAlt className="text-[#F0B341] w-6 h-6" />
                  Explore Other Available Apartments
                </h2>
                {relatedLoading ? (
                  <div className="flex items-center justify-center gap-3 p-8 bg-black/50 rounded-xl border border-[#D4AF37]/20">
                    <FaSpinner className="animate-spin text-3xl text-[#F0B341]" />
                    <span className="text-white/90 text-base">Loading apartments...</span>
                  </div>
                ) : relatedError ? (
                  <div className="text-center p-8 bg-black/50 rounded-xl border border-[#D4AF37]/20">
                    <p className="text-[#F0B341]">{relatedError}</p>
                  </div>
                ) : relatedListings.length === 0 ? (
                  <div className="text-center p-8 bg-black/50 rounded-xl border border-[#D4AF37]/20">
                    <p className="text-[#F0B341]">No related apartments found</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                    {relatedListings.slice(0, 3).map((listing) => (
                      <Link
                        key={listing._id}
                        to={`/listing/${listing._id}`}
                        className="group bg-black rounded-xl border border-[#D4AF37]/30 hover:border-[#F0B341]/50 transition-all duration-300 overflow-hidden shadow-lg hover:shadow-xl hover:shadow-[#F0B341]/10"
                      >
                        <div className="relative aspect-[4/3] overflow-hidden">
                          <img
                            src={listing.images[0]}
                            alt={listing.name}
                            className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                          <div className="absolute bottom-0 left-0 right-0 p-4 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                            <div className="flex items-center gap-2 text-[#F0B341] text-sm">
                              <FaBed className="w-4 h-4" />
                              <span>{listing.bedrooms} beds</span>
                              <FaBath className="w-4 h-4 ml-2" />
                              <span>{listing.bathrooms} baths</span>
                            </div>
                          </div>
                        </div>
                        <div className="p-4 space-y-3">
                          <div>
                            <h3 className="text-lg font-semibold text-[#F9FAFB] line-clamp-1 group-hover:text-[#F0B341] transition-colors duration-300">
                              {listing.name}
                            </h3>
                            <p className="text-[#D4AF37] text-sm line-clamp-1 mt-1">
                              {listing.address}
                            </p>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-[#F0B341] font-bold">₦{listing.regularPrice.toLocaleString()}</span>
                              <span className="text-[#D4AF37]/70 text-sm">/month</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <FaStar className="text-[#F0B341] w-4 h-4" />
                              <span className="text-[#F9FAFB] text-sm">4.8</span>
                            </div>
                          </div>
                          <div className="pt-2">
                            <button className="w-full py-2.5 px-4 bg-gradient-to-r from-[#D4AF37]/20 to-[#F0B341]/20 hover:from-[#D4AF37]/30 hover:to-[#F0B341]/30 text-[#F0B341] rounded-lg transition-all duration-300 flex items-center justify-center gap-2 group-hover:scale-105">
                              <span className="text-sm font-semibold">View Details</span>
                              <FaArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </button>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
                <div className="text-center mt-8">
                  <Link
                    to="/public-available-apartments"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#D4AF37] to-[#F0B341] hover:from-[#F0B341] hover:to-[#D4AF37] text-[#030712] rounded-xl text-base font-semibold transition-all duration-300 hover:scale-105 hover:ring-2 hover:ring-[#F0B341]/40 shadow-md"
                  >
                    View More Apartments
                    <FaArrowRight className="w-4 h-4" />
                  </Link>
                </div>
            </div>
          </div>

            <div className="space-y-6 lg:sticky lg:top-8 space-y-6">
              <div className="bg from-[#1A1F2E] to-[#2A2F3E] rounded-xl p-6 border border-[#D4AF37]/30 hover:border-[#F0B341]/50 transition-all duration-300 shadow-lg animate-fade-in">
                <div className="flex items-center gap-3 mb-6">
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#D4AF37] to-[#F0B341] rounded-full blur-lg opacity-70 group-hover:opacity-90 transition-all duration-300" />
                    <div className="relative w-14 h-14 rounded-full bg-black border border-[#D4AF37]/40 flex items-center justify-center">
                      <FaUser className="text-[#F0B341] w-7 h-7" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-">{listing.userRef?.username}</h3>
                    <p className="text-[#D4AF37] text-sm">Professional Agent</p>
                  </div>
                </div>

              <div className="space-y-4">
                  {userRole === "Agent" && (
                    <>
                      <button
                        onClick={handleEditListing}
                        className="w-full bg-gradient-to-r from-[#D4AF37] to-[#F0B341] hover:from-[#F0B341] hover:to-[#D4AF37] text-[#030712] py-3 px-6 rounded-xl font-semibold text-base transition-all duration-300 hover:scale-105 hover:ring-2 hover:ring-[#F0B341]/40 shadow-md"
                      >
                        Update Listing
                      </button>
                      <button
                        onClick={handleToggleAvailability}
                        className="w-full bg-gradient-to-r from-[#D4AF37] to-[#F0B341] hover:from-[#F0B341] hover:to-[#D4AF37] text-[#030712] py-3 px-6 rounded-xl font-semibold text-base transition-all duration-300 hover:scale-105 hover:ring-2 hover:ring-[#F0B341]/40 shadow-md"
                        disabled={isUpdatingAvailability}
                      >
                        {isUpdatingAvailability ? (
                          <>
                            <FaSpinner className="animate-spin w-5 h-5 mr-2" />
                            Updating...
                          </>
                        ) : (
                          listing.availabilityStatus === "Available" ? "Mark as Unavailable" : "Mark as Available"
                        )}
                      </button>
                    </>
                  )}
                </div>
                </div>

              <div className=" rounded-xl p-6 border border-[#D4AF37]/30 hover:border-[#F0B341]/50 transition-all duration-300 shadow-lg animate-fade-in">
                <div className="flex items-center gap-2 mb-4 justify-center">
                  <FaShieldAlt className="text-[#F0B341] w-5 h-5" />
                  <h3 className="text-xl font-bold text-[#F9FAFB]">Safety Tips</h3>
                  </div>
                <ul className="space-y-3">
                  {[
                    "Never pay for property inspection",
                    "View property with trusted companions",
                    "Verify property condition in person",
                    "Confirm ownership before payment",
                    "Only pay when ready to move in"
                  ].map((tip, index) => (
                    <li key={index} className="flex items-center gap-3 text-[#D4AF37] text-sm bg-[#030712]/50 p-3 rounded-lg border border-[#D4AF37]/20">
                      <div className="w-2 h-2 rounded-full bg-[#F0B341]" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
                  </div>

              {userRole !== "Agent" && (
                <button
                  onClick={() => setReportModalOpen(true)}
                  className="w-full  hover:bg-[#F0B341] text-[#F9FAFB] hover:text-[#030712] py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-all duration-300 border border-[#D4AF37]/30 hover:border-[#F0B341]/50 hover:ring-2 hover:ring-[#F0B341]/40 shadow-lg animate-fade-in"
                >
                  <FaExclamationTriangle className="w-5 h-5" />
                  <span className="text-base font-semibold">Report Abuse</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {showImageModal && (
        <div 
          className="fixed inset-0 bg-black/95 flex items-center justify-center z-50 cursor-pointer"
          onClick={() => setShowImageModal(false)}
        >
          <button
            onClick={() => setShowImageModal(false)}
            className="absolute top-6 right-6 p-3 rounded-full bg-[#1A1F2E] hover:bg-[#F0B341] transition-all duration-300 hover:ring-2 hover:ring-[#F0B341]/40 shadow-sm"
            aria-label="Close image modal"
          >
            <FaCompress className="w-5 h-5 text-[#F0B341]" />
          </button>
          <img 
            src={selectedImage} 
            alt="Full size" 
            className="max-w-[90vw] max-h-[90vh] object-contain rounded-xl shadow-lg"
          />
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 bg-black/95 flex items-center justify-center z-50 px-2 sm:px-4 overflow-y-auto">
          <div className="relative w-full max-w-4xl mx-auto  from-[#18130A] via-[#1A1F2E]/90 to-[#2A2F3E]/95 rounded-2xl p-2 sm:p-6 border border-[#F0B341]/20 shadow-2xl flex flex-col min-h-[80vh] max-h-[95vh] overflow-y-auto">
              <button
                onClick={() => setModalOpen(false)}
              className="absolute top-2 right-2 sm:-top-3 sm:-right-3 p-4 rounded-full bg-[#18130A] hover:bg-[#F0B341]/20 transition-all duration-300 hover:ring-2 hover:ring-[#F0B341]/40 shadow-sm group z-50"
              aria-label="Close booking modal"
              >
              <FaTimes className="w-5 h-5 text-[#F0B341] group-hover:rotate-90 transition-transform duration-300" />
              </button>
            {/* Breadcrumb */}
            <nav className="flex flex-wrap items-center gap-2 text-xs mb-4 pt-8 sm:pt-0 px-2 sm:px-0" aria-label="Breadcrumb">
              <Link to="/" className="text-[#F0B341] hover:underline">Home</Link>
              <FaChevronRight className="text-[#F0B341] w-3 h-3" />
              <Link to="/public-available-apartments" className="text-[#F0B341] hover:underline">Available Apartments</Link>
              <FaChevronRight className="text-[#F0B341] w-3 h-3" />
              <span className="text-[#F0B341] font-semibold truncate max-w-[100px] sm:max-w-xs">{listing.name}</span>
              <FaChevronRight className="text-[#F0B341] w-3 h-3" />
              <span className="text-white font-semibold">Book Now</span>
            </nav>
            <div className="flex flex-col lg:flex-row gap-6 w-full flex-1 overflow-y-auto">
              {/* Form Section */}
              <div className="flex-1 min-w-0">
                <div className="space-y-4">
                  {/* Stepper */}
                  <div className="relative mb-6">
                    <div className="absolute left-0 right-0 h-1 bg-[#18130A] rounded-full">
                      <div 
                        className="absolute left-0 h-full bg-gradient-to-r from-[#F0B341] via-[#D4AF37] to-[#F0B341] rounded-full transition-all duration-500 shadow-md"
                        style={{ width: `${(currentStep / 3) * 100}%` }}
                      />
                    </div>
                    <div className="flex justify-between">
                      {[1, 2, 3].map((step) => (
                        <div 
                          key={step}
                          className="w-8 h-8 rounded-full flex items-center justify-center relative m-2"
                        >
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all duration-300 font-bold text-base shadow-md ${
                            currentStep >= step 
                              ? 'bg-gradient-to-br from-[#F0B341] to-[#D4AF37] text-black border-[#F0B341]' 
                              : 'bg-[#18130A] text-[#F0B341] border-[#F0B341]/40'
                          }`}>
                            {step}
            </div>
                          <div className="absolute -bottom-5 text-xs text-[#F0B341] font-semibold w-max left-1/2 -translate-x-1/2">
                            {step === 1 ? 'Details' : step === 2 ? 'Guests' : 'Review'}
          </div>
        </div>
                      ))}
              </div>
            </div>
                  {/* Booking Form Steps */}
                  <form onSubmit={handleNextStep} className="space-y-4">
                    {currentStep === 1 && (
                      <div className="space-y-3">
                        {/* Full Name */}
                        <div>
                          <label className="block text-sm font-semibold text-white mb-1">Full Name</label>
                          <div className="relative">
                            <FaUser className="absolute left-3 top-1/2 -translate-y-1/2 text-[#F0B341] w-4 h-4" />
                            <input
                              type="text"
                              value={bookingDetails.fullName}
                              onChange={(e) => handleInputChange(e, 'fullName')}
                              className="w-full px-10 py-2 rounded-lg bg-[#18130A] text-white placeholder-[#F0B341]/60 focus:outline-none focus:ring-1 focus:ring-[#F0B341] border border-[#F0B341]/40 text-sm"
                              placeholder="Enter your full name"
                            />
                </div>
                          {errors.fullName && <p className="text-yellow-300 text-xs mt-1">{errors.fullName}</p>}
                </div>
                        {/* Email */}
                        <div>
                          <label className="block text-sm font-semibold text-white mb-1">Email Address</label>
                          <div className="relative">
                            <FaEnvelope className="absolute left-3 top-1/2 -translate-y-1/2 text-[#F0B341] w-4 h-4" />
                    <input
                      type="email"
                      value={bookingDetails.email}
                              onChange={(e) => handleInputChange(e, 'email')}
                              className="w-full px-10 py-2 rounded-lg bg-[#18130A] text-white placeholder-[#F0B341]/60 focus:outline-none focus:ring-1 focus:ring-[#F0B341] border border-[#F0B341]/40 text-sm"
                              placeholder="Enter your email address"
                            />
                  </div>
                          {errors.email && <p className="text-yellow-300 text-xs mt-1">{errors.email}</p>}
                </div>
                        {/* Check-in Date */}
                        <div>
                          <label className="block text-sm font-semibold text-white mb-1">Check-in Date</label>
                          <div className="relative flex items-center">
                            <FaCalendarAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-[#F0B341] w-4 h-4" />
                            <DatePicker
                              selected={bookingDetails.checkInDate ? new Date(bookingDetails.checkInDate.split('/').reverse().join('-')) : null}
                              onChange={date => {
                                const day = String(date.getDate()).padStart(2, '0');
                                const month = String(date.getMonth() + 1).padStart(2, '0');
                                const year = date.getFullYear();
                                const formatted = `${day}/${month}/${year}`;
                                setBookingDetails(prev => ({ ...prev, checkInDate: formatted }));
                                // If check-out is before new check-in, update check-out to one month after check-in
                                const checkOutDate = new Date(date);
                                checkOutDate.setMonth(checkOutDate.getMonth() + 1);
                                const outDay = String(checkOutDate.getDate()).padStart(2, '0');
                                const outMonth = String(checkOutDate.getMonth() + 1).padStart(2, '0');
                                const outYear = checkOutDate.getFullYear();
                                const formattedOut = `${outDay}/${outMonth}/${outYear}`;
                                if (!bookingDetails.checkOutDate || new Date(bookingDetails.checkOutDate.split('/').reverse().join('-')) <= date) {
                                  setBookingDetails(prev => ({ ...prev, checkOutDate: formattedOut }));
                                }
                              }}
                              minDate={new Date()}
                              dateFormat="dd/MM/yyyy"
                              className="w-full px-10 py-2 rounded-lg bg-[#18130A] text-white placeholder-[#F0B341]/60 focus:outline-none focus:ring-1 focus:ring-[#F0B341] border border-[#F0B341]/40 text-sm"
                              placeholderText="Select check-in date"
                              showPopperArrow={false}
                            />
                          </div>
                          {errors.checkInDate && <p className="text-yellow-300 text-xs mt-1">{errors.checkInDate}</p>}
                        </div>
                        {/* Check-out Date */}
                        <div>
                          <label className="block text-sm font-semibold text-white mb-1">Check-out Date</label>
                          <div className="relative flex items-center">
                            <FaCalendarAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-[#F0B341] w-4 h-4" />
                            <DatePicker
                              selected={bookingDetails.checkOutDate ? new Date(bookingDetails.checkOutDate.split('/').reverse().join('-')) : null}
                              onChange={date => {
                                const day = String(date.getDate()).padStart(2, '0');
                                const month = String(date.getMonth() + 1).padStart(2, '0');
                                const year = date.getFullYear();
                                const formatted = `${day}/${month}/${year}`;
                                setBookingDetails(prev => ({ ...prev, checkOutDate: formatted }));
                              }}
                              minDate={bookingDetails.checkInDate ? new Date(bookingDetails.checkInDate.split('/').reverse().join('-')) : new Date()}
                              dateFormat="dd/MM/yyyy"
                              className="w-full px-10 py-2 rounded-lg bg-[#18130A] text-white placeholder-[#F0B341]/60 focus:outline-none focus:ring-1 focus:ring-[#F0B341] border border-[#F0B341]/40 text-sm"
                              placeholderText="Select check-out date"
                              showPopperArrow={false}
                            />
                          </div>
                          {errors.checkOutDate && <p className="text-yellow-300 text-xs mt-1">{errors.checkOutDate}</p>}
                        </div>
                        {/* Step Buttons */}
                        <div className="flex gap-2 pt-4">
                          {currentStep > 1 && (
                            <button
                              type="button"
                              onClick={handlePreviousStep}
                              className="flex-1 px-4 py-2 bg-[#18130A] text-white rounded-lg text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 border border-[#F0B341]/40"
                            >
                              <FaArrowLeft className="w-4 h-4" />
                              Previous
                            </button>
                          )}
                          <button
                            type="submit"
                            className="flex-1 px-4 py-2 bg-gradient-to-r from-[#F0B341] to-[#D4AF37] text-black rounded-lg text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 shadow-md hover:scale-105 hover:ring-2 hover:ring-[#F0B341]/40"
                          >
                            Next
                            <FaArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                    {currentStep === 2 && (
                      <div className="space-y-3">
                        {/* Number of Adults */}
                        <div>
                          <label className="block text-sm font-semibold text-white mb-1">Number of Adults</label>
                          <div className="relative">
                            <FaUserFriends className="absolute left-3 top-1/2 -translate-y-1/2 text-[#F0B341] w-4 h-4" />
                    <input
                              type="number"
                              min="1"
                              value={bookingDetails.adults}
                              onChange={(e) => setBookingDetails(prev => ({ ...prev, adults: e.target.value }))}
                              className="w-full px-10 py-2 rounded-lg bg-[#18130A] text-white placeholder-[#F0B341]/60 focus:outline-none focus:ring-1 focus:ring-[#F0B341] border border-[#F0B341]/40 text-sm"
                              placeholder="Number of adults"
                            />
                  </div>
                          {errors.adults && <p className="text-yellow-300 text-xs mt-1">{errors.adults}</p>}
                </div>
                        {/* Number of Children */}
                        <div>
                          <label className="block text-sm font-semibold text-white mb-1">Number of Children</label>
                          <div className="relative">
                            <FaChild className="absolute left-3 top-1/2 -translate-y-1/2 text-[#F0B341] w-4 h-4" />
                            <input
                              type="number"
                              min="0"
                              value={bookingDetails.children}
                              onChange={(e) => setBookingDetails(prev => ({ ...prev, children: e.target.value }))}
                              className="w-full px-10 py-2 rounded-lg bg-[#18130A] text-white placeholder-[#F0B341]/60 focus:outline-none focus:ring-1 focus:ring-[#F0B341] border border-[#F0B341]/40 text-sm"
                              placeholder="Number of children"
                            />
              </div>
                          {errors.children && <p className="text-yellow-300 text-xs mt-1">{errors.children}</p>}
                        </div>
                        {/* Additional Info */}
                        <div>
                          <label className="block text-sm font-semibold text-white mb-1">Additional Information</label>
                          <textarea
                            value={bookingDetails.additionalInfo}
                            onChange={(e) => setBookingDetails(prev => ({ ...prev, additionalInfo: e.target.value }))}
                            className="w-full px-4 py-2 rounded-lg bg-[#18130A] text-white placeholder-[#F0B341]/60 focus:outline-none focus:ring-1 focus:ring-[#F0B341] border border-[#F0B341]/40 text-sm min-h-[80px]"
                            placeholder="Any special requests or additional information..."
                          />
                        </div>
                        {/* Step Buttons */}
                        <div className="flex gap-2 pt-4">
                          {currentStep > 1 && (
                <button
                  type="button"
                              onClick={handlePreviousStep}
                              className="flex-1 px-4 py-2 bg-[#18130A] text-white rounded-lg text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 border border-[#F0B341]/40"
                >
                              <FaArrowLeft className="w-4 h-4" />
                              Previous
                </button>
                          )}
                <button
                  type="submit"
                            className="flex-1 px-4 py-2 bg-gradient-to-r from-[#F0B341] to-[#D4AF37] text-black rounded-lg text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 shadow-md hover:scale-105 hover:ring-2 hover:ring-[#F0B341]/40"
                >
                            Next
                            <FaArrowRight className="w-4 h-4" />
                </button>
            </div>
                </div>
                    )}
                    {currentStep === 3 && (
                      <div className="space-y-3">
                        <h3 className="text-base font-semibold text-white">Booking Summary</h3>
                        <div className="bg-[#18130A] p-4 rounded-lg space-y-2 border border-[#F0B341]/40">
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>
                              <span className="text-[#F0B341]">Full Name:</span>
                              <span className="text-white ml-2">{bookingDetails.fullName}</span>
            </div>
                            <div>
                              <span className="text-[#F0B341]">Email:</span>
                              <span className="text-white ml-2">{bookingDetails.email}</span>
                            </div>
                            <div>
                              <span className="text-[#F0B341]">Check-in:</span>
                              <span className="text-white ml-2">{bookingDetails.checkInDate}</span>
                            </div>
                            <div>
                              <span className="text-[#F0B341]">Check-out:</span>
                              <span className="text-white ml-2">{bookingDetails.checkOutDate}</span>
                            </div>
                            <div>
                              <span className="text-[#F0B341]">Adults:</span>
                              <span className="text-white ml-2">{bookingDetails.adults}</span>
                            </div>
                            <div>
                              <span className="text-[#F0B341]">Children:</span>
                              <span className="text-white ml-2">{bookingDetails.children}</span>
                            </div>
                          </div>
                          {bookingDetails.additionalInfo && (
                            <div className="pt-2 border-t border-[#F0B341]/20 mt-2">
                              <span className="text-[#F0B341] text-sm block">Additional Info:</span>
                              <span className="text-white text-sm">{bookingDetails.additionalInfo}</span>
                            </div>
                          )}
                          <div className="flex justify-between pt-3 border-t border-[#F0B341]/20 mt-3">
                            <span className="text-[#F0B341] font-semibold">Total Amount:</span>
                            <span className="text-[#F0B341] text-lg font-semibold">₦{listing.regularPrice.toLocaleString()} per month</span>
                          </div>
                        </div>
                        {/* Step Buttons */}
                        <div className="flex gap-2 pt-4">
                          {currentStep > 1 && (
                            <button
                              type="button"
                              onClick={handlePreviousStep}
                              className="flex-1 px-4 py-2 bg-[#18130A] text-white rounded-lg text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 border border-[#F0B341]/40"
                            >
                              <FaArrowLeft className="w-4 h-4" />
                              Previous
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={handleBookingSubmit}
                            className="flex-1 px-4 py-2 bg-gradient-to-r from-[#F0B341] to-[#D4AF37] text-black rounded-lg text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 shadow-md hover:scale-105 hover:ring-2 hover:ring-[#F0B341]/40"
                            disabled={isProcessingPayment}
                          >
                            {isProcessingPayment ? (
                              <>
                                <FaSpinner className="animate-spin w-4 h-4" />
                                Processing...
                              </>
                            ) : (
                              <>
                                <FaMoneyBillWave className="w-4 h-4" />
                                Proceed to Payment
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
            </form>
                </div>
              </div>
              {/* Summary Card Section */}
              <div className="hidden lg:block w-[350px] flex-shrink-0">
                <div className="bg-gradient-to-br from-black via-[#000000] to-[#000000] rounded-2xl p-6 border border-[#F0B341]/30 shadow-lg flex flex-col gap-4 h-full">
                  <div className="aspect-video rounded-lg overflow-hidden mb-4 border-2 border-[#F0B341]/20">
                    <img 
                      src={listing.images[0]} 
                      alt={listing.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2 truncate">{listing.name}</h3>
                  <div className="flex items-center gap-2 text-[#F0B341] mb-4">
                    <FaMapMarkerAlt className="w-4 h-4" />
                    <span className="text-sm text-white">{listing.address}</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-[#F0B341]">Price per month</span>
                      <span className="text-[#F0B341] font-semibold">₦{listing.regularPrice.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-[#F0B341]">Bedrooms</span>
                      <span className="text-white">{listing.bedrooms}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-[#F0B341]">Bathrooms</span>
                      <span className="text-white">{listing.bathrooms}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-[#F0B341]">Furnished</span>
                      <span className="text-white">{listing.furnished ? "Yes" : "No"}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Report Abuse Modal */}
      <ReportAbuseModal
        open={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        onSubmit={handleReportAbuse}
        value={description}
        onChange={e => setDescription(e.target.value)}
        loading={isSubmittingReport}
      />

      <div className="mt-12">
        <Footer />
      </div>
    </main>
  );
}