// src/components/Loading.jsx

import React from "react";

export const Loading = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-pink-50 to-rose-100">
      
      {/* Spinner */}
      <div className="relative">
        <div className="w-16 h-16 border-4 border-rose-200 border-t-rose-600 rounded-full animate-spin"></div>
        <div className="absolute inset-0 w-16 h-16 border-4 border-pink-200 border-b-pink-500 rounded-full animate-spin opacity-50"></div>
      </div>

      {/* Brand Text */}
      <h1 className="mt-6 text-2xl font-bold text-rose-600 tracking-wide">
        GlamStreet
      </h1>

      <p className="text-sm text-rose-400 mt-2">
        Loading your beauty experience...
      </p>
    </div>
  );
};