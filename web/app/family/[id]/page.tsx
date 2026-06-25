"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import api from "@/lib/api";
import Navbar from "@/app/components/Navbar";

export default function FamilyMemberDashboard() {
  const params = useParams();
  const id = params?.id;

  const [member, setMember] = useState<any>(null);

  const fetchMember = async () => {
    try {
      const res = await api.get("/family/");

      const found = res.data.find(
        (m: any) => String(m.id) === String(id)
      );

      setMember(found);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    if (id) {
      fetchMember();
    }
  }, [id]);

  // BMI Calculation
  const calculateBMI = () => {
    if (!member?.height || !member?.weight) return 0;

    const heightInMeters = member.height / 100;
    const bmi = member.weight / (heightInMeters * heightInMeters);

    return bmi.toFixed(1);
  };

  if (!member) {
    return (
      <div className="bg-gray-950 min-h-screen text-white">
        <Navbar />

        <div className="p-6">
          <h1 className="text-2xl font-bold">Loading...</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-950 min-h-screen text-white">
      <Navbar />

      <div className="p-6">

        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold">
              {member.name}'s Health Profile
            </h1>

            <p className="text-gray-400 mt-1">
              Medical dashboard and reports
            </p>
          </div>

          <div className="flex gap-3">

            {/* DASHBOARD BUTTON */}
            <Link href={`/family/${id}/dashboard`}>
              <button className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg font-semibold transition">
                Dashboard
              </button>
            </Link>

            {/* ADD REPORT BUTTON */}
            <Link href={`/family/${id}/reports`}>
              <button className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg font-semibold transition">
                + Add Report
              </button>
            </Link>

          </div>
        </div>

        {/* PROFILE CARD */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 mb-6">
          <h2 className="text-xl font-bold mb-4">
            Personal Information
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">

            {/* NAME */}
            <div className="bg-gray-800 p-4 rounded-lg">
              <p className="text-gray-400 text-sm">Name</p>
              <p className="text-lg font-bold">{member.name}</p>
            </div>

            {/* AGE */}
            <div className="bg-gray-800 p-4 rounded-lg">
              <p className="text-gray-400 text-sm">Age</p>
              <p className="text-lg font-bold">{member.age}</p>
            </div>

            {/* WEIGHT */}
            <div className="bg-gray-800 p-4 rounded-lg">
              <p className="text-gray-400 text-sm">Weight</p>
              <p className="text-lg font-bold">
                {member.weight} kg
              </p>
            </div>

            {/* HEIGHT */}
            <div className="bg-gray-800 p-4 rounded-lg">
              <p className="text-gray-400 text-sm">Height</p>
              <p className="text-lg font-bold">
                {member.height} cm
              </p>
            </div>

            {/* BMI */}
            <div className="bg-gray-800 p-4 rounded-lg">
              <p className="text-gray-400 text-sm">BMI</p>
              <p className="text-lg font-bold">
                {calculateBMI()}
              </p>
            </div>

          </div>
        </div>

        {/* MEDICAL SECTION */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 mb-6">

          <h2 className="text-xl font-bold mb-4">
            Medical Sections
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">

            {/* HEART */}
            <Link href={`/family/${id}/organ/heart`}>
              <div className="bg-gray-800 hover:bg-red-700 transition p-5 rounded-xl cursor-pointer">
                ❤️ Heart
              </div>
            </Link>

            {/* LUNGS */}
            <Link href={`/family/${id}/organ/lungs`}>
              <div className="bg-gray-800 hover:bg-blue-700 transition p-5 rounded-xl cursor-pointer">
                🫁 Lungs
              </div>
            </Link>

            {/* BRAIN */}
            <Link href={`/family/${id}/organ/brain`}>
              <div className="bg-gray-800 hover:bg-purple-700 transition p-5 rounded-xl cursor-pointer">
                🧠 Brain
              </div>
            </Link>

            {/* BLOOD */}
            <Link href={`/family/${id}/organ/blood`}>
              <div className="bg-gray-800 hover:bg-pink-700 transition p-5 rounded-xl cursor-pointer">
                🩸 Blood Tests
              </div>
            </Link>

            {/* DIGESTION */}
            <Link href={`/family/${id}/organ/digestion`}>
              <div className="bg-gray-800 hover:bg-yellow-700 transition p-5 rounded-xl cursor-pointer">
                🍽 Digestion
              </div>
            </Link>

            {/* BONES */}
            <Link href={`/family/${id}/organ/bones`}>
              <div className="bg-gray-800 hover:bg-gray-700 transition p-5 rounded-xl cursor-pointer">
                🦴 Bones
              </div>
            </Link>

          </div>
        </div>

        {/* REPORTS */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">

          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">
              Reports & Medical Files
            </h2>

            <Link href={`/family/${id}/reports`}>
              <button className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg">
                Upload Report
              </button>
            </Link>
          </div>

          <div className="bg-gray-800 rounded-lg p-6 text-center text-gray-400">
            No reports uploaded yet
          </div>

        </div>

      </div>
    </div>
  );
}