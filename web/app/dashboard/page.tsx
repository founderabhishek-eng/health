"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import Navbar from "@/app/components/Navbar";

export default function DashboardPage() {
  const [family, setFamily] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/family/")
      .then((res) => setFamily(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-gray-950 min-h-screen text-white">
      <Navbar />

      <div className="p-6 max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-400 mt-1">Family health overview</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <p className="text-gray-400 text-sm">Family Members</p>
            <p className="text-4xl font-bold mt-1">{family.length}</p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <p className="text-gray-400 text-sm">Reports Uploaded</p>
            <p className="text-4xl font-bold mt-1">—</p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <p className="text-gray-400 text-sm">Health Alerts</p>
            <p className="text-4xl font-bold mt-1 text-yellow-400">—</p>
          </div>
        </div>

        {/* Family Members */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Family Members</h2>
            <Link href="/family">
              <button className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-semibold transition">
                Manage Family
              </button>
            </Link>
          </div>

          {loading ? (
            <p className="text-gray-400">Loading...</p>
          ) : family.length === 0 ? (
            <div className="text-center py-10 text-gray-400">
              <p className="text-lg mb-3">No family members added yet</p>
              <Link href="/family">
                <button className="bg-green-600 hover:bg-green-700 px-5 py-2 rounded-lg font-semibold transition">
                  + Add First Member
                </button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {family.map((member: any) => (
                <Link key={member.id} href={`/family/${member.id}`}>
                  <div className="bg-gray-800 hover:bg-gray-700 transition rounded-xl p-4 cursor-pointer">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-bold text-lg">{member.name}</p>
                        <p className="text-gray-400 text-sm">
                          {member.age} yrs · {member.gender} · {member.weight}kg · {member.height}cm
                        </p>
                      </div>
                      <span className="text-gray-500 text-xl">→</span>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <span className="text-xs bg-blue-600/30 text-blue-300 px-2 py-1 rounded">
                        View Profile
                      </span>
                      <span className="text-xs bg-green-600/30 text-green-300 px-2 py-1 rounded">
                        Upload Report
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
