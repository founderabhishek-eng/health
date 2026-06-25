"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import Navbar from "../components/Navbar";
import Link from "next/link";

export default function FamilyPage() {
  const [family, setFamily] = useState<any[]>([]);

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [gender, setGender] = useState("");

  const fetchData = () => {
    api.get("/family/")
      .then((res) => setFamily(res.data))
      .catch((err) => console.log(err));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const addMember = async () => {
    if (!name || !age || !weight || !height || !gender) {
      alert("All fields are required");
      return;
    }

    if (
      Number(age) <= 0 ||
      Number(weight) <= 0 ||
      Number(height) <= 0
    ) {
      alert("Age, Weight and Height must be greater than 0");
      return;
    }

    await api.post("/family/", {
      name,
      age,
      weight,
      height,
      gender,
    });

    setName("");
    setAge("");
    setWeight("");
    setHeight("");
    setGender("");

    fetchData();
  };

  return (
    <div className="bg-gray-900 min-h-screen text-white">
      <Navbar />

      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">
          Family Members
        </h1>

        {/* FORM */}
        <div className="bg-gray-800 p-5 rounded-lg mb-6 space-y-4">

          {/* NAME */}
          <div>
            <label className="text-sm text-gray-300">
              Name
            </label>
            <input
              className="block w-full p-2 mt-1 text-black rounded"
              placeholder="Enter name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* AGE */}
          <div>
            <label className="text-sm text-gray-300">
              Age
            </label>
            <input
              className="block w-full p-2 mt-1 text-black rounded"
              type="number"
              placeholder="Enter age"
              value={age}
              onChange={(e) => setAge(e.target.value)}
            />
          </div>

          {/* WEIGHT */}
          <div>
            <label className="text-sm text-gray-300">
              Weight (kg)
            </label>
            <input
              className="block w-full p-2 mt-1 text-black rounded"
              type="number"
              placeholder="Enter weight"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
            />
          </div>

          {/* HEIGHT */}
          <div>
            <label className="text-sm text-gray-300">
              Height (cm)
            </label>
            <input
              className="block w-full p-2 mt-1 text-black rounded"
              type="number"
              placeholder="Enter height"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
            />
          </div>

          {/* GENDER */}
          <div>
            <label className="text-sm text-gray-300">
              Gender
            </label>
            <input
              className="block w-full p-2 mt-1 text-black rounded"
              placeholder="Male / Female"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
            />
          </div>

          <button
            onClick={addMember}
            className="bg-green-600 px-4 py-2 rounded hover:bg-green-700"
          >
            Add Member
          </button>
        </div>

        {/* LIST */}
        <div className="space-y-3">
          {family.map((f: any, i: number) => {
            const id = f.id || f._id;

            return (
              <Link key={i} href={`/family/${id}`}>
                <div className="bg-gray-800 p-4 rounded cursor-pointer hover:bg-gray-700 transition">

                  <p><b>Name:</b> {f.name}</p>
                  <p><b>Age:</b> {f.age}</p>
                  <p><b>Weight:</b> {f.weight}</p>
                  <p><b>Height:</b> {f.height}</p>
                  <p><b>Gender:</b> {f.gender}</p>

                  <p className="text-sm text-gray-400 mt-2">
                    Click to open dashboard →
                  </p>
                </div>
              </Link>
            );
          })}
        </div>

      </div>
    </div>
  );
}