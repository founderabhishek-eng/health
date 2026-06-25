"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import Navbar from "../components/Navbar";

export default function Dashboard() {
  const [family, setFamily] = useState([]);

  useEffect(() => {
    api.get("/family/")
      .then((res) => setFamily(res.data))
      .catch((err) => console.log(err));
  }, []);

  return (
    <div className="bg-gray-900 min-h-screen text-white">
      <Navbar />

      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">Dashboard</h1>

        <div className="bg-gray-800 p-4 rounded-lg">
          <h2 className="text-lg">Total Family Members</h2>
          <p className="text-3xl font-bold">{family.length}</p>
        </div>
      </div>
    </div>
  );
}