import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gray-100">

      <div className="bg-white p-10 rounded-2xl shadow-lg w-[400px]">

        <h1 className="text-4xl font-bold text-center mb-4">
          🏥 Health Monitor
        </h1>

        <p className="text-center text-gray-600 mb-8">
          Personal & Family Health Dashboard
        </p>

        <div className="flex flex-col gap-4">

          <Link href="/login">
            <button className="w-full bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700">
              Login
            </button>
          </Link>

          <Link href="/signup">
            <button className="w-full bg-green-600 text-white py-3 rounded-xl hover:bg-green-700">
              Signup
            </button>
          </Link>

        </div>

      </div>

    </main>
  );
}