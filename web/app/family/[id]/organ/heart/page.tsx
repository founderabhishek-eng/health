"use client";

import { useParams } from "next/navigation";
import Navbar from "@/app/components/Navbar";
import Link from "next/link";

export default function HeartPage() {
  const { id } = useParams();

  return (
    <div className="bg-gray-950 min-h-screen text-white">
      <Navbar />

      <div className="p-6">

        {/* TOP BAR */}
        <div className="flex justify-between items-center mb-6">

          <div>
            <h1 className="text-3xl font-bold">
              ❤️ Heart Dashboard
            </h1>

            <p className="text-gray-400">
              Family Member ID: {id}
            </p>
          </div>

          <Link href={`/family/${id}`}>
            <button className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg">
              ← Back to Dashboard
            </button>
          </Link>

        </div>

        {/* HEART INFO */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6">

          <h2 className="text-2xl font-bold mb-4">
            Heart Information
          </h2>

          <p className="text-gray-300 mb-4">
            The heart pumps blood throughout the body
            and supplies oxygen and nutrients.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

            <div className="bg-gray-800 p-4 rounded-lg">
              ❤️ Heart Rate
            </div>

            <div className="bg-gray-800 p-4 rounded-lg">
              🩸 Blood Pressure
            </div>

            <div className="bg-gray-800 p-4 rounded-lg">
              📈 ECG Reports
            </div>

            <div className="bg-gray-800 p-4 rounded-lg">
              🧪 Cholesterol
            </div>

          </div>

        </div>

        {/* REPORTS */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">

          <h2 className="text-2xl font-bold mb-4">
            Heart Reports
          </h2>

          <div className="bg-gray-800 p-6 rounded-lg text-gray-400 text-center">
            No heart reports uploaded yet
          </div>

        </div>

      </div>
    </div>
  );
}