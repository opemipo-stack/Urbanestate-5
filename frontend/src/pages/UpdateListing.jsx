import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast"; // Replace react-toastify with react-hot-toast


export default function UpdateListing() {
  const navigate = useNavigate();
  const { listingId } = useParams();
  const [isLoading, setIsLoading] = useState(true);
  const [listing, setListing] = useState(null);
  const [files, setFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [uploadError, setUploadError] = useState("");
  const [uploading, setUploading] = useState(false);

  // Get auth data once
  const agentToken = localStorage.getItem("agentToken");
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  // Initial data fetch
  useEffect(() => {
    // Check auth first
    if (!agentToken || !currentUser) {
      toast.error("Authentication required");
      navigate("/login");
      return;
    }

    // Fetch listing data
    fetch(`/api/listing/get/${listingId}`)
      .then((res) => res.json())
      .then((data) => {
        if (!data || data.error) {
          throw new Error(data?.error || "Failed to fetch listing");
        }

        // Check ownership
        if (data.userRef._id !== currentUser._id) {
          throw new Error("You can only edit your own listings");
        }

        setListing(data);
        setImagePreviews(data.images || []);
      })
      .catch((error) => {
        console.error("Error:", error);
        toast.error(error.message);
        navigate("/agent-dashboard");
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [listingId, agentToken, currentUser, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!listing) return;

    try {
      setUploading(true);
      const formData = new FormData(e.target);
      const updateData = {
        name: formData.get("name"),
        description: formData.get("description"),
        address: formData.get("address"),
        regularPrice: Number(formData.get("regularPrice")),
        category: formData.get("category"),
        bathrooms: Number(formData.get("bathrooms")),
        bedrooms: Number(formData.get("bedrooms")),
        parking: formData.get("parking") === "on",
        furnished: formData.get("furnished") === "on",
        images: imagePreviews,
        userRef: currentUser._id,
        availabilityStatus: listing.availabilityStatus,
      };

      const res = await fetch(`/api/listing/update/${listingId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${agentToken}`,
        },
        body: JSON.stringify(updateData),
        credentials: "include",
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Update failed");

      toast.success("Apartment updated!"); // Updated toast message
      navigate(`/listing/${listingId}`);
    } catch (error) {
      console.error("Update error:", error);
      toast.error(error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleImageSubmit = async () => {
    if (files.length === 0) {
      toast.error("Please select images first");
      return;
    }

    if (files.length + imagePreviews.length > 6) {
      toast.error("Maximum 6 images allowed");
      return;
    }

    setUploading(true);
    try {
      const uploadPromises = Array.from(files).map((file) => {
        const data = new FormData();
        data.append("file", file);
        data.append("upload_preset", import.meta.env.VITE_UPLOAD_PRESET);
        data.append("cloud_name", import.meta.env.VITE_CLOUD_NAME);

        return fetch("https://api.cloudinary.com/v1_1/dpiornkik/image/upload", {
          method: "POST",
          body: data,
        }).then((res) => res.json());
      });

      const results = await Promise.all(uploadPromises);
      const urls = results.map((result) => result.url);
      setImagePreviews((prev) => [...prev, ...urls]);
      setFiles([]);
      toast.success("Images uploaded successfully!");
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Failed to upload images");
    } finally {
      setUploading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-black">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-[#F0B341]"></div>
      </div>
    );
  }

  if (!listing) {
    return null;
  }

  return (
    <main className="p-6 max-w-4xl mx-auto bg-black min-h-screen">
      <h1 className="text-4xl font-bold text-[#F0B341] mb-6">Update Listing</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-6 bg-black p-6 rounded-lg shadow-lg border border-[#F0B341]/20">
        <div className="flex flex-col w-full">
          <label htmlFor="name" className="text-lg font-medium text-[#F0B341]">
            Apartment Name
          </label>
          <input
            type="text"
            name="name"
            id="name"
            defaultValue={listing.name}
            className="input input-bordered w-full border-[#F0B341] focus:border-[#F0B341] focus:ring-[#F0B341] bg-[#1A1A1A] text-white"
            required
          />
        </div>

        <div className="flex flex-col w-full">
          <label htmlFor="description" className="text-lg font-medium text-[#F0B341]">
            Description
          </label>
          <textarea
            name="description"
            id="description"
            defaultValue={listing.description}
            className="textarea textarea-bordered w-full border-[#F0B341] focus:border-[#F0B341] focus:ring-[#F0B341] bg-[#1A1A1A] text-white"
            required
          />
        </div>

        <div className="flex flex-col w-full">
          <label htmlFor="address" className="text-lg font-medium text-[#F0B341]">
            Address
          </label>
          <input
            type="text"
            name="address"
            id="address"
            defaultValue={listing.address}
            className="input input-bordered w-full border-[#F0B341] focus:border-[#F0B341] focus:ring-[#F0B341] bg-[#1A1A1A] text-white"
            required
          />
        </div>

        <div className="flex flex-col w-full">
          <label htmlFor="category" className="text-lg font-medium text-[#F0B341]">
            Category
          </label>
          <select
            name="category"
            id="category"
            defaultValue={listing.category}
            className="select select-bordered w-full border-[#F0B341] focus:border-[#F0B341] focus:ring-[#F0B341] bg-[#1A1A1A] text-white"
            required
          >
            <option value="Studio">Studio</option>
            <option value="Apartment">Apartment</option>
            <option value="Duplex">Duplex</option>
            <option value="House">House</option>
          </select>
        </div>

        <div className="flex gap-6 items-center flex-wrap">
          <div className="flex gap-2 items-center">
            <input
              type="checkbox"
              name="parking"
              id="parking"
              defaultChecked={listing.parking}
              className="checkbox checkbox-[#F0B341]"
            />
            <span className="text-lg text-[#F0B341]">Parking Spot</span>
          </div>
          <div className="flex gap-2 items-center">
            <input
              type="checkbox"
              name="furnished"
              id="furnished"
              defaultChecked={listing.furnished}
              className="checkbox checkbox-[#F0B341]"
            />
            <span className="text-lg text-[#F0B341]">Furnished</span>
          </div>
        </div>

        <div className="flex gap-6">
          <div className="flex flex-col w-full">
            <label htmlFor="bathrooms" className="text-lg font-medium text-[#F0B341]">
              Bathrooms
            </label>
            <input
              type="number"
              name="bathrooms"
              id="bathrooms"
              defaultValue={listing.bathrooms}
              className="input input-bordered w-full border-[#F0B341] focus:border-[#F0B341] focus:ring-[#F0B341] bg-[#1A1A1A] text-white"
              min="1"
              required
            />
          </div>
          <div className="flex flex-col w-full">
            <label htmlFor="bedrooms" className="text-lg font-medium text-[#F0B341]">
              Bedrooms
            </label>
            <input
              type="number"
              name="bedrooms"
              id="bedrooms"
              defaultValue={listing.bedrooms}
              className="input input-bordered w-full border-[#F0B341] focus:border-[#F0B341] focus:ring-[#F0B341] bg-[#1A1A1A] text-white"
              min="1"
              required
            />
          </div>
          <div className="flex flex-col w-full">
            <label htmlFor="regularPrice" className="text-lg font-medium text-[#F0B341]">
              Regular Price (₦)
            </label>
            <input
              type="number"
              name="regularPrice"
              id="regularPrice"
              defaultValue={listing.regularPrice}
              className="input input-bordered w-full border-[#F0B341] focus:border-[#F0B341] focus:ring-[#F0B341] bg-[#1A1A1A] text-white"
              min="1"
              required
            />
          </div>
        </div>

        <div className="flex flex-col w-full">
          <label htmlFor="images" className="text-lg font-medium text-[#F0B341]">
            Images
          </label>
          <input
            type="file"
            id="images"
            accept="image/*"
            multiple
            onChange={(e) => setFiles(Array.from(e.target.files))}
            className="file-input file-input-bordered w-full border-[#F0B341] bg-[#1A1A1A] text-white"
          />
          <button
            type="button"
            onClick={handleImageSubmit}
            className="btn bg-[#F0B341] text-black hover:bg-[#F0B341]/80 mt-2"
            disabled={uploading}
          >
            {uploading ? "Uploading..." : "Upload Images"}
          </button>
        </div>

        {imagePreviews.length > 0 && (
          <div className="flex gap-4 flex-wrap">
            {imagePreviews.map((url, index) => (
              <div key={index} className="relative">
                <img
                  src={url}
                  alt="listing"
                  className="w-24 h-24 object-cover rounded-lg shadow-md border-2 border-[#F0B341]/20"
                />
                <button
                  type="button"
                  onClick={() => {
                    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
                  }}
                  className="absolute top-1 right-1 bg-[#F0B341] text-black rounded-full w-6 h-6 flex items-center justify-center hover:bg-[#F0B341]/80"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        <button
          type="submit"
          className="btn bg-[#F0B341] text-black hover:bg-[#F0B341]/80 w-full mt-6 py-3 rounded-lg shadow-md"
          disabled={uploading}
        >
          {uploading ? "Updating..." : "Update Listing"}
        </button>

        {uploadError && (
          <p className="text-[#F0B341] text-center mt-2">{uploadError}</p>
        )}
      </form>
    </main>
  );
}