import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FaHome, FaUpload, FaBed, FaBath, FaParking, FaCouch, FaMoneyBillWave, FaImage } from "react-icons/fa";
import "react-toastify/dist/ReactToastify.css";

export default function CreateListing() {
  const [files, setFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [uploadError, setUploadError] = useState("");
  const [uploading, setUploading] = useState(false);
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

  // ... existing useEffect, handleImageSubmit, storeImage, handleImageChange, handleChange, handleSubmit functions ...

  return (
    <div className="min-h-screen p-3 sm:p-6 bg-gradient-to-br from-[#030712] via-[#0A1120] to-[#0F172A]">
      {/* Background Gradient Overlay */}
      <div className="fixed inset-0 bg-gradient-to-br from-indigo-500/5 via-purple-500/5 to-pink-500/5 pointer-events-none" />

      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="bg-[#0F1629]/40 backdrop-blur-xl rounded-xl sm:rounded-2xl border border-white/5 p-4 sm:p-8 mb-4 sm:mb-8 shadow-lg">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="p-2 sm:p-3 bg-indigo-500/10 rounded-lg sm:rounded-xl">
              <FaHome className="w-6 h-6 sm:w-8 sm:h-8 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-xl sm:text-3xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Create New Listing
              </h1>
              <p className="text-sm sm:text-base text-gray-400 mt-0.5 sm:mt-1">Fill in the details to create a new property listing</p>
            </div>
          </div>
        </div>

        {/* Main Form */}
        <form className="bg-[#0F1629]/40 backdrop-blur-xl rounded-xl sm:rounded-2xl border border-white/5 p-4 sm:p-8 shadow-lg" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-8">
            {/* Left Column */}
            <div className="space-y-4 sm:space-y-6">
              {/* Apartment Name */}
              <div className="space-y-1.5 sm:space-y-2">
                <label htmlFor="name" className="block text-sm font-medium text-gray-300">
                  Apartment Name
                </label>
                <input
                  type="text"
                  id="name"
                  className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl bg-[#1A2137]/60 border border-white/5 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all duration-300 text-sm sm:text-base"
                  placeholder="Enter apartment name"
                  onChange={handleChange}
                  value={formData.name}
                  required
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5 sm:space-y-2">
                <label htmlFor="description" className="block text-sm font-medium text-gray-300">
                  Description
                </label>
                <textarea
                  id="description"
                  rows="4"
                  className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl bg-[#1A2137]/60 border border-white/5 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all duration-300 text-sm sm:text-base"
                  placeholder="Describe the property"
                  onChange={handleChange}
                  value={formData.description}
                  required
                />
              </div>

              {/* Address */}
              <div className="space-y-1.5 sm:space-y-2">
                <label htmlFor="address" className="block text-sm font-medium text-gray-300">
                  Address
                </label>
                <input
                  type="text"
                  id="address"
                  className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl bg-[#1A2137]/60 border border-white/5 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all duration-300 text-sm sm:text-base"
                  placeholder="Enter property address"
                  onChange={handleChange}
                  value={formData.address}
                  required
                />
              </div>

              {/* Category */}
              <div className="space-y-1.5 sm:space-y-2">
                <label htmlFor="category" className="block text-sm font-medium text-gray-300">
                  Property Type
                </label>
                <select
                  id="category"
                  className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl bg-[#1A2137]/60 border border-white/5 text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all duration-300 text-sm sm:text-base"
                  onChange={handleChange}
                  value={formData.category}
                  required
                >
                  <option value="Studio">Studio</option>
                  <option value="1 Bedroom">1 Bedroom</option>
                  <option value="2 Bedrooms">2 Bedrooms</option>
                  <option value="3 Bedrooms">3 Bedrooms</option>
                  <option value="4+ Bedrooms">4+ Bedrooms</option>
                </select>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4 sm:space-y-6">
              {/* Features Grid */}
              <div className="grid grid-cols-2 gap-3 sm:gap-6">
                {/* Bedrooms */}
                <div className="space-y-1.5 sm:space-y-2">
                  <label htmlFor="bedrooms" className="block text-sm font-medium text-gray-300">
                    <div className="flex items-center gap-2">
                      <FaBed className="text-indigo-400 w-4 h-4" />
                      Bedrooms
                    </div>
                  </label>
                  <input
                    type="number"
                    id="bedrooms"
                    min="1"
                    className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl bg-[#1A2137]/60 border border-white/5 text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all duration-300 text-sm sm:text-base"
                    onChange={handleChange}
                    value={formData.bedrooms}
                  />
                </div>

                {/* Bathrooms */}
                <div className="space-y-1.5 sm:space-y-2">
                  <label htmlFor="bathrooms" className="block text-sm font-medium text-gray-300">
                    <div className="flex items-center gap-2">
                      <FaBath className="text-indigo-400 w-4 h-4" />
                      Bathrooms
                    </div>
                  </label>
                  <input
                    type="number"
                    id="bathrooms"
                    min="1"
                    className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl bg-[#1A2137]/60 border border-white/5 text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all duration-300 text-sm sm:text-base"
                    onChange={handleChange}
                    value={formData.bathrooms}
                  />
                </div>
              </div>

              {/* Price */}
              <div className="space-y-1.5 sm:space-y-2">
                <label htmlFor="regularPrice" className="block text-sm font-medium text-gray-300">
                  <div className="flex items-center gap-2">
                    <FaMoneyBillWave className="text-emerald-400 w-4 h-4" />
                    Regular Price (₦)
                  </div>
                </label>
                <input
                  type="number"
                  id="regularPrice"
                  min="1"
                  className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl bg-[#1A2137]/60 border border-white/5 text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all duration-300 text-sm sm:text-base"
                  onChange={handleChange}
                  value={formData.regularPrice}
                />
              </div>

              {/* Checkboxes */}
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-6">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      id="parking"
                      onChange={handleChange}
                      checked={formData.parking}
                      className="sr-only peer"
                    />
                    <div className="w-10 h-6 bg-[#1A2137]/60 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-500/50"></div>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaParking className="text-indigo-400 w-4 h-4" />
                    <span className="text-sm text-gray-300 group-hover:text-gray-200 transition-colors">Parking</span>
                  </div>
                </label>

                <label className="flex items-center gap-2 cursor-pointer group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      id="furnished"
                      onChange={handleChange}
                      checked={formData.furnished}
                      className="sr-only peer"
                    />
                    <div className="w-10 h-6 bg-[#1A2137]/60 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-500/50"></div>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaCouch className="text-indigo-400 w-4 h-4" />
                    <span className="text-sm text-gray-300 group-hover:text-gray-200 transition-colors">Furnished</span>
                  </div>
                </label>
              </div>

              {/* Image Upload */}
              <div className="space-y-3 sm:space-y-4">
                <label className="block text-sm font-medium text-gray-300">
                  <div className="flex items-center gap-2">
                    <FaImage className="text-indigo-400 w-4 h-4" />
                    Property Images
                  </div>
                </label>
                <div className="relative">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="w-full px-4 py-6 sm:py-8 rounded-lg sm:rounded-xl bg-[#1A2137]/60 border border-white/5 border-dashed text-center">
                    <FaUpload className="w-6 h-6 sm:w-8 sm:h-8 mx-auto text-gray-400 mb-2" />
                    <p className="text-sm sm:text-base text-gray-400">Drag & drop images here or click to browse</p>
                    <p className="text-xs sm:text-sm text-gray-500 mt-1">Maximum 6 images</p>
                  </div>
                </div>
                
                <button
                  type="button"
                  onClick={handleImageSubmit}
                  className="w-full px-4 sm:px-6 py-2.5 sm:py-3 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 rounded-lg sm:rounded-xl border border-indigo-500/20 transition-all duration-300 flex items-center justify-center gap-2 text-sm sm:text-base"
                  disabled={uploading}
                >
                  <FaUpload className="w-4 h-4" />
                  {uploading ? "Uploading..." : "Upload Images"}
                </button>
              </div>

              {/* Image Previews */}
              {imagePreviews.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 mt-4">
                  {imagePreviews.map((image, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={image}
                        alt={`Preview ${index}`}
                        className="w-full h-20 sm:h-24 object-cover rounded-lg border border-white/5"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg flex items-center justify-center">
                        <span className="text-white text-xs sm:text-sm">Image {index + 1}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Error Message */}
          {uploadError && (
            <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-red-500/10 border border-red-500/20 rounded-lg sm:rounded-xl">
              <p className="text-red-400 text-sm">{uploadError}</p>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full mt-6 sm:mt-8 px-4 sm:px-6 py-3 sm:py-4 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white rounded-lg sm:rounded-xl font-medium transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 text-sm sm:text-base"
            disabled={uploading}
          >
            <FaHome className="w-4 h-4 sm:w-5 sm:h-5" />
            {uploading ? "Creating Listing..." : "Create Listing"}
          </button>
        </form>
      </div>
    </div>
  );
} 