"use client";

import Navbar from "@/app/components/Navbar";

export default function BonesPage() {
  return (
    <div className="bg-gray-950 min-h-screen text-white">
      <Navbar />

      <div className="p-6">

        <h1 className="text-3xl font-bold mb-4">
          🦴 Bones Dashboard
        </h1>

        <div className="bg-gray-900 p-5 rounded-xl mb-6">

          <h2 className="text-xl font-bold mb-3">
            About Bones
          </h2>

          <p className="text-gray-300">
            Bones support the body, protect organs, and store minerals.
          </p>

        </div>

        <div className="grid md:grid-cols-2 gap-4">

          <div className="bg-gray-900 p-5 rounded-xl">
            <p className="text-gray-400">Bone Density</p>
            <h2 className="text-3xl font-bold">Healthy</h2>
          </div>

          <div className="bg-gray-900 p-5 rounded-xl">
            <p className="text-gray-400">Calcium Level</p>
            <h2 className="text-3xl font-bold">Normal</h2>
          </div>

        </div>

      </div>
    </div>
  );
}