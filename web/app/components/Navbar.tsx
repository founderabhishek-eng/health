import Link from "next/link";

export default function Navbar() {
  return (
    <div className="bg-black text-white p-4 flex gap-6">
      <Link href="/dashboard">Dashboard</Link>
      <Link href="/family">Family</Link>
    </div>
  );
}