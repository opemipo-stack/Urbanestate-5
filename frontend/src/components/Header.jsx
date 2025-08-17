import React from 'react';
import { Link } from 'react-router-dom';

const Header = () => {
  return (
    <div className="bg-bg-[#141414]">
      {/* ... inside your navbar component ... */}
      <Link 
        to="/login"
        className="text-gray-100 hover:text-[#D4AF37] transition-colors duration-300"
      >
        Sign In
      </Link>
    </div>
  );
};

export default Header; 