import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FaHome, FaUpload, FaBed, FaBath, FaParking, FaCouch, FaMoneyBillWave, FaImage, FaSpinner } from "react-icons/fa";
import "react-toastify/dist/ReactToastify.css";

export default function CreateListing() {
  const [files, setFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [uploadError, setUploadError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    address: "",
    regularPrice: 100,
    category: "Studio",
    bathrooms: 1,
    bedrooms: 1,
    parking: false,
    furnished: false,
    images: [],
  });

  const navigate = useNavigate();
  const agentToken = localStorage.getItem("agentToken");
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  useEffect(() => {
    if (!agentToken || !currentUser) {
      toast.error("You must sign in first");
      navigate("/login");
    }
  }, [navigate, agentToken, currentUser]);

  const handleChange = (e) => {
    const { id, type, value, checked } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [id]: type === "checkbox" ? checked : type === "number" ? parseInt(value) || 1 : value,
    }));
  };

  const handleImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    // Validate file types and sizes
    const validFiles = selectedFiles.filter((file) => {
      const isImage = file.type.startsWith("image/");
      const isSizeValid = file.size <= 5 * 1024 * 1024; // 5MB limit
      if (!isImage) {
        toast.error(`${file.name} is not an image file`);
        return false;
      }
      if (!isSizeValid) {
        toast.error(`${file.name} exceeds 5MB limit`);
        return false;
      }
      return true;
    });

    if (validFiles.length > 0) {
      setFiles(validFiles);
      setUploadError("");
      toast.info(`${validFiles.length} file${validFiles.length > 1 ? "s" : ""} selected`);
    } else {
      setFiles([]);
      setUploadError("No valid images selected");
    }
  };

  async function handleImageSubmit() {
    setUploadError("");
    setUploading(true);
    setUploadProgress(0);

    if (files.length === 0) {
      setUploadError("Please choose an image to upload");
      setUploading(false);
      toast.error("Please choose an image to upload");
      return;
    }

    if (files.length + formData.images.length > 6) {
      setUploadError("You can only upload 6 images per listing");
      setUploading(false);
      toast.error("You can only upload 6 images per listing");
      return;
    }

    const uploadedUrls = [];
    let completedUploads = 0;

    // Upload files sequentially
    for (const file of files) {
      try {
        const url = await storeImage(file, (progress) => {
          // Calculate overall progress
          const fileProgress = (progress / files.length) + (completedUploads * 100 / files.length);
          setUploadProgress(fileProgress);
        });
        uploadedUrls.push(url);
        completedUploads++;
      } catch (error) {
        toast.error(`Failed to upload ${file.name}: ${error.message}`);
        // Continue with next file
      }
    }

    if (uploadedUrls.length > 0) {
      setFormData((prevState) => ({
        ...prevState,
        images: [...prevState.images, ...uploadedUrls],
      }));
      setImagePreviews((prev) => [...prev, ...uploadedUrls]);
      toast.success(`Successfully uploaded ${uploadedUrls.length} image${uploadedUrls.length > 1 ? "s" : ""}`);
    } else {
      setUploadError("No images were uploaded successfully");
      toast.error("No images were uploaded successfully");
    }

    setUploading(false);
    setUploadProgress(0);
    setFiles([]); // Clear selected files
  }

  async function storeImage(file, onProgress) {
    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", import.meta.env.VITE_UPLOAD_PRESET);
    data.append("cloud_name", import.meta.env.VITE_CLOUD_NAME);

    const response = await fetch(`https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUD_NAME}/image/upload`, {
      method: "POST",
      body: data,
      // Simulate progress for fetch (since fetch doesn't natively support progress)
      onUploadProgress: (progressEvent) => {
        if (progressEvent.lengthComputable) {
          const progress = (progressEvent.loaded / progressEvent.total) * 100;
          onProgress(progress);
        }
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || `Upload failed with status: ${response.status}`);
    }

    const result = await response.json();
    return result.secure_url;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (formData.images.length < 1) {
        setUploadError("You must upload at least one image");
        toast.error("You must upload at least one image");
        return;
      }
      setUploading(true);

      const res = await fetch("/api/listing/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${agentToken}`,
        },
        body: JSON.stringify({
          ...formData,
          userRef: currentUser._id,
        }),
      });

      const data = await res.json();
      if (data.success === false) {
        setUploadError(data.message);
        toast.error(data.message);
      } else {
        toast.success("Listing created successfully!");
        navigate(`/listing/${data._id}`, { state: { from: "agent-listings" } });
      }
    } catch (error) {
      setUploadError(error.message);
      toast.error(error.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="min-h-screen p-3 sm:p-6 md:p-8 bg-black">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-4 sm:mb-8 flex flex-col sm:flex-row items-center gap-3 sm:gap-4 bg-gray-800 p-3 sm:p-4 rounded-lg shadow-md shadow-yellow-400/20">
          <div className="p-2 bg-yellow-100 rounded-lg border border-yellow-300">
            <FaHome className="w-6 h-6 sm:w-8 sm:h-8 text-yellow-500" />
          </div>
          <div className="text-center sm:text-left">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white">Create New Listing</h1>
            <p className="text-gray-200 mt-1 sm:mt-2 text-sm sm:text-base">
              Fill in the details to create a new property listing
            </p>
          </div>
        </div>

        {/* Main Form */}
        <form
          className="bg-gray-900 rounded-xl p-4 sm:p-6 md:p-8 border border-yellow-300 shadow-md shadow-yellow-400/20 relative"
          onSubmit={handleSubmit}
        >
          <div className="absolute inset-0 bg-black/60 rounded-xl"></div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 md:gap-8">
            {/* Left Column */}
            <div className="space-y-4 sm:space-y-6">
              <div className="space-y-2">
                <label htmlFor="name" className="block text-sm sm:text-base font-semibold text-white">
                  Apartment Name
                </label>
                <input
                  type="text"
                  id="name"
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg bg-gray-800/80 border border-yellow-200 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400 hover:border-yellow-300 transition-all duration-300 text-sm sm:text-base"
                  placeholder="Enter apartment name"
                  onChange={handleChange}
                  value={formData.name}
                  required
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="description" className="block text-sm sm:text-base font-semibold text-white">
                  Description
                </label>
                <textarea
                  id="description"
                  rows="4"
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg bg-gray-800/80 border border-yellow-200 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400 hover:border-yellow-300 transition-all duration-300 text-sm sm:text-base"
                  placeholder="Describe the property"
                  onChange={handleChange}
                  value={formData.description}
                  required
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="address" className="block text-sm sm:text-base font-semibold text-white">
                  Address
                </label>
                <input
                  type="text"
                  id="address"
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg bg-gray-800/80 border border-yellow-200 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400 hover:border-yellow-300 transition-all duration-300 text-sm sm:text-base"
                  placeholder="Enter property address"
                  onChange={handleChange}
                  value={formData.address}
                  required
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="category" className="block text-sm sm:text-base font-semibold text-white">
                  Property Type
                </label>
                <select
                  id="category"
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg bg-gray-800/80 border border-yellow-200 text-white focus:outline-none focus:ring-2 focus:ring-yellow-400 hover:border-yellow-300 transition-all duration-300 text-sm sm:text-base"
                  onChange={handleChange}
                  value={formData.category}
                  required
                >
                  <option value="Studio">Studio</option>
                  <option value="Apartment">Apartment</option>
                  <option value="Duplex">Duplex</option>
                  <option value="House">House</option>
                </select>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4 sm:space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div className="space-y-2">
                  <label htmlFor="bedrooms" className="block text-sm sm:text-base font-semibold text-white">
                    <div className="flex items-center gap-2">
                      <FaBed className="text-yellow-400 w-4 h-4 sm:w-5 sm:h-5" />
                      Bedrooms
                    </div>
                  </label>
                  <input
                    type="number"
                    id="bedrooms"
                    min="1"
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg bg-gray-800/80 border border-yellow-200 text-white focus:outline-none focus:ring-2 focus:ring-yellow-400 hover:border-yellow-300 transition-all duration-300 text-sm sm:text-base"
                    onChange={handleChange}
                    value={formData.bedrooms}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="bathrooms" className="block text-sm sm:text-base font-semibold text-white">
                    <div className="flex items-center gap-2">
                      <FaBath className="text-yellow-400 w-4 h-4 sm:w-5 sm:h-5" />
                      Bathrooms
                    </div>
                  </label>
                  <input
                    type="number"
                    id="bathrooms"
                    min="1"
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg bg-gray-800/80 border border-yellow-200 text-white focus:outline-none focus:ring-2 focus:ring-yellow-400 hover:border-yellow-300 transition-all duration-300 text-sm sm:text-base"
                    onChange={handleChange}
                    value={formData.bathrooms}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="regularPrice" className="block text-sm sm:text-base font-semibold text-white">
                  <div className="flex items-center gap-2">
                    <FaMoneyBillWave className="text-yellow-400 w-4 h-4 sm:w-5 sm:h-5" />
                    Regular Price (₦)
                  </div>
                </label>
                <input
                  type="number"
                  id="regularPrice"
                  min="1"
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg bg-gray-800/80 border border-yellow-200 text-white focus:outline-none focus:ring-2 focus:ring-yellow-400 hover:border-yellow-300 transition-all duration-300 text-sm sm:text-base"
                  onChange={handleChange}
                  value={formData.regularPrice}
                  required
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <div className="relative">
                    <input
                      type="checkbox"
                      id="parking"
                      onChange={handleChange}
                      checked={formData.parking}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-700 rounded-full peer-checked:bg-yellow-400/50 peer-checked:after:translate-x-[1.4rem] after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaParking className="text-yellow-400 w-4 h-4 sm:w-5 sm:h-5" />
                    <span className="text-gray-200 hover:text-white transition-colors text-sm sm:text-base">
                      Parking
                    </span>
                  </div>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <div className="relative">
                    <input
                      type="checkbox"
                      id="furnished"
                      onChange={handleChange}
                      checked={formData.furnished}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-700 rounded-full peer-checked:bg-yellow-400/50 peer-checked:after:translate-x-[1.4rem] after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaCouch className="text-yellow-400 w-4 h-4 sm:w-5 sm:h-5" />
                    <span className="text-gray-200 hover:text-white transition-colors text-sm sm:text-base">
                      Furnished
                    </span>
                  </div>
                </label>
              </div>

              <div className="space-y-2">
                <label className="block text-sm sm:text-base font-semibold text-white">
                  Images (First image will be the cover, max 6)
                </label>
                <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
                  <input
                    type="file"
                    id="images"
                    accept="image/*"
                    multiple
                    onChange={handleImageChange}
                    className="hidden"
                  />
                  <label
                    htmlFor="images"
                    className="w-full sm:flex-1 cursor-pointer bg-gray-800/80 border border-yellow-200 rounded-lg p-3 sm:p-4 text-center hover:bg-gray-700/80 transition-colors"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <FaUpload className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400" />
                      <span className="text-xs sm:text-sm text-gray-200">
                        {files.length > 0
                          ? `${files.length} file${files.length > 1 ? "s" : ""} selected`
                          : "Click to upload images"}
                      </span>
                    </div>
                  </label>
                  <button
                    type="button"
                    onClick={handleImageSubmit}
                    disabled={files.length === 0 || uploading}
                    className="w-full sm:w-auto px-4 py-2 bg-yellow-500 text-black rounded-lg hover:bg-yellow-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm sm:text-base"
                  >
                    {uploading ? (
                      <div className="flex items-center justify-center gap-2">
                        <FaSpinner className="animate-spin" />
                        <span>Uploading...</span>
                      </div>
                    ) : (
                      "Upload"
                    )}
                  </button>
                </div>
                {uploadProgress > 0 && (
                  <div className="mt-2">
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-yellow-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      ></div>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-300 mt-1">
                      Uploading: {Math.round(uploadProgress)}%
                    </p>
                  </div>
                )}
                {uploadError && (
                  <p className="text-red-400 text-xs sm:text-sm mt-2">{uploadError}</p>
                )}
                <p className="text-xs sm:text-sm text-gray-300 mt-2">
                  {formData.images.length}/6 images uploaded
                </p>
              </div>

              {imagePreviews.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 mt-4">
                  {imagePreviews.map((image, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={image}
                        alt={`Preview ${index}`}
                        className="w-full h-20 sm:h-24 object-cover rounded-lg border border-yellow-200"
                      />
                      <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg flex items-center justify-center z-10">
                        <span className="text-white text-xs sm:text-sm font-medium">
                          Image {index + 1}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {uploadError && (
            <div className="relative z-10 mt-4 sm:mt-6 p-3 sm:p-4 bg-gray-800/80 border border-yellow-200 rounded-lg">
              <p className="text-yellow-400 text-sm sm:text-base">{uploadError}</p>
            </div>
          )}

          <button
            type="submit"
            className="relative z-10 w-full mt-6 sm:mt-8 px-4 sm:px-6 py-3 sm:py-4 bg-gradient-to-r from-yellow-400 to-yellow-600 text-black rounded-lg font-semibold text-base sm:text-lg transition-all duration-300 flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-yellow-400/20 disabled:opacity-50"
            disabled={uploading}
          >
            <FaHome className="w-5 h-5 sm:w-6 sm:h-6" />
            {uploading ? "Creating Listing..." : "Create Listing"}
          </button>
        </form>
      </div>
    </div>
  );
}