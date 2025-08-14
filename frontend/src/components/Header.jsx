import React from "react";
import { Link } from "react-router-dom";

const Header = () => {
  return (
    <header className="bg-blue-600 text-white shadow-md">
      <div className="container mx-auto flex justify-between items-center p-4">
        {/* Logo / Title */}
        <h1 className="text-xl font-bold">Teacher App</h1>

        {/* Navigation Links */}
        <nav className="flex space-x-6">
          <Link
            to="/"
            className="hover:bg-blue-700 px-3 py-1 rounded transition"
          >
            Home
          </Link>
          <Link
            to="/add"
            className="hover:bg-blue-700 px-3 py-1 rounded transition"
          >
            Add
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default Header;
