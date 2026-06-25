"use client";

import { useState } from "react";
import api from "../../lib/api";
import { useRouter } from "next/navigation";

export default function SignupPage() {

  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSignup = async () => {

    try {

      const response = await api.post(
        "/auth/signup",
        {
          full_name: fullName,
          email: email,
          password: password,
        }
      );

      console.log(response.data);

      alert("Signup successful");

      router.push("/login");

    } catch (error: any) {

      console.log("FULL ERROR:", error);

      console.log(
        "BACKEND ERROR:",
        error?.response?.data
      );

      alert(
        JSON.stringify(
          error?.response?.data ||
          error.message
        )
      );
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-900">

      <div className="bg-gray-800 p-10 rounded-2xl shadow-2xl w-[420px] border border-gray-700">

        <h1 className="text-4xl font-bold text-white text-center mb-2">
          🏥 Health Monitor
        </h1>

        <p className="text-gray-300 text-center mb-8">
          Create your account
        </p>

        <div className="flex flex-col gap-5">

          <div>
            <label className="block text-white mb-2 font-medium">
              Full Name
            </label>

            <input
              type="text"
              placeholder="Enter your full name"
              className="w-full bg-gray-700 text-white border border-gray-600 p-3 rounded-xl outline-none focus:border-green-500"
              value={fullName}
              onChange={(e) =>
                setFullName(e.target.value)
              }
            />
          </div>

          <div>
            <label className="block text-white mb-2 font-medium">
              Email
            </label>

            <input
              type="email"
              placeholder="Enter your email"
              className="w-full bg-gray-700 text-white border border-gray-600 p-3 rounded-xl outline-none focus:border-green-500"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
            />
          </div>

          <div>
            <label className="block text-white mb-2 font-medium">
              Password
            </label>

            <input
              type="password"
              placeholder="Enter your password"
              className="w-full bg-gray-700 text-white border border-gray-600 p-3 rounded-xl outline-none focus:border-green-500"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
            />
          </div>

          <button
            onClick={handleSignup}
            className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-semibold transition"
          >
            Create Account
          </button>

        </div>

      </div>

    </main>
  );
}