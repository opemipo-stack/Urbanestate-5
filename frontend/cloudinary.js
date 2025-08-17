import React from 'react';
import { CloudinaryContext, Image, Transformation } from 'cloudinary-react';

// Create a component for displaying images from Cloudinary
const DisplayImage = () => {
  return (
    <CloudinaryContext cloudName="process.env.CLOUDINARY_CLOUD_NAME">
      <div className="image-container">
        {/* Display an image using the Image component */}
        <Image publicId="sample.jpg">
          <Transformation width="300" height="300" crop="fill" />
        </Image>
      </div>
    </CloudinaryContext>
  );
};

export default DisplayImage;
