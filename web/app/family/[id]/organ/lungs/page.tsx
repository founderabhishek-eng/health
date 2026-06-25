"use client";

import Navbar from "@/app/components/Navbar";

export default function LungsPage() {
  return (
    <div className="bg-gray-950 min-h-screen text-white">
      <Navbar />

      <div className="p-6">

        <h1 className="text-3xl font-bold mb-4">
          🫁 Lungs Dashboard
        </h1>

        <div className="bg-gray-900 p-5 rounded-xl mb-6">
          <p className="text-gray-300">
            Lungs help the body breathe and exchange oxygen.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">

          <div className="bg-gray-900 p-5 rounded-xl">
            <p className="text-gray-400">Oxygen Level</p>
            <h2 className="text-3xl font-bold">98%</h2>
          </div>

          <div className="bg-gray-900 p-5 rounded-xl">
            <p className="text-gray-400">Breathing Status</p>
            <h2 className="text-3xl font-bold">Healthy</h2>
          </div>

        </div>

      </div>
    </div>
  );
}