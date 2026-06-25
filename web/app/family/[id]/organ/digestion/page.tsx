"use client";

import Navbar from "@/app/components/Navbar";

export default function DigestionPage() {
  return (
    <div className="bg-gray-950 min-h-screen text-white">
      <Navbar />

      <div className="p-6">

        <h1 className="text-3xl font-bold mb-4">
          🍽 Digestion Dashboard
        </h1>

        <div className="bg-gray-900 p-5 rounded-xl">
          <p className="text-gray-300">
            Digestion helps break down food and absorb nutrients.
          </p>
        </div>

      </div>
    </div>
  );
}