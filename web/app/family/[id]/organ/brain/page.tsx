"use client";

import Navbar from "@/app/components/Navbar";

export default function BrainPage() {
  return (
    <div className="bg-gray-950 min-h-screen text-white">
      <Navbar />

      <div className="p-6">

        <h1 className="text-3xl font-bold mb-4">
          🧠 Brain Dashboard
        </h1>

        <div className="bg-gray-900 p-5 rounded-xl mb-6">
          <p className="text-gray-300">
            The brain controls memory, thinking, movement, and emotions.
          </p>
        </div>

        <div className="bg-gray-900 p-5 rounded-xl">
          <h2 className="text-2xl font-bold">
            Cognitive Health: Good
          </h2>
        </div>

      </div>
    </div>
  );
}