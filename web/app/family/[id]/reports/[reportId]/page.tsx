"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import Navbar from "@/app/components/Navbar";

type Biomarker = {
  name: string;
  short_name: string;
  value: number;
  unit: string;
  reference_min: number;
  reference_max: number;
  status: "normal" | "high" | "low" | "critical_high" | "critical_low";
  category: string;
  interpretation: string;
};

type Analysis = {
  summary: string;
  overall_status: "normal" | "attention_needed" | "critical";
  biomarkers: Biomarker[];
  recommendations: string[];
  flags: string[];
};

type Report = {
  id: number;
  report_name: string;
  report_type: string;
  hospital: string;
  doctor: string;
  date: string;
  llm_provider: string;
  analysis: Analysis;
};

const STATUS_CONFIG = {
  normal: { label: "Normal", bg: "bg-green-500/20", text: "text-green-400", border: "border-green-500/40", bar: "bg-green-500" },
  high: { label: "High", bg: "bg-orange-500/20", text: "text-orange-400", border: "border-orange-500/40", bar: "bg-orange-500" },
  low: { label: "Low", bg: "bg-blue-500/20", text: "text-blue-400", border: "border-blue-500/40", bar: "bg-blue-500" },
  critical_high: { label: "Critical High", bg: "bg-red-500/20", text: "text-red-400", border: "border-red-500/40", bar: "bg-red-500" },
  critical_low: { label: "Critical Low", bg: "bg-red-500/20", text: "text-red-400", border: "border-red-500/40", bar: "bg-red-500" },
};

const OVERALL_STATUS_CONFIG = {
  normal: { label: "All Good", color: "text-green-400", bg: "bg-green-500/10 border-green-500/30" },
  attention_needed: { label: "Needs Attention", color: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/30" },
  critical: { label: "Critical — See Doctor", color: "text-red-400", bg: "bg-red-500/10 border-red-500/30" },
};

function RangeBar({ marker }: { marker: Biomarker }) {
  const { value, reference_min, reference_max } = marker;
  if (!reference_min && !reference_max) return null;

  // Show value position within a range of [min * 0.5, max * 1.5]
  const rangeMin = reference_min * 0.5;
  const rangeMax = reference_max * 1.5;
  const total = rangeMax - rangeMin;

  const lowPos = ((reference_min - rangeMin) / total) * 100;
  const highPos = ((reference_max - rangeMin) / total) * 100;
  const valuePos = Math.min(100, Math.max(0, ((value - rangeMin) / total) * 100));

  const cfg = STATUS_CONFIG[marker.status] || STATUS_CONFIG.normal;

  return (
    <div className="mt-3">
      <div className="relative h-2 bg-gray-700 rounded-full">
        {/* Normal zone */}
        <div
          className="absolute h-2 bg-green-500/30 rounded-full"
          style={{ left: `${lowPos}%`, width: `${highPos - lowPos}%` }}
        />
        {/* Value indicator */}
        <div
          className={`absolute w-3 h-3 rounded-full ${cfg.bar} -top-0.5 -translate-x-1/2 border-2 border-gray-900`}
          style={{ left: `${valuePos}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-gray-500 mt-1">
        <span>{reference_min} {marker.unit}</span>
        <span className="text-gray-400">Normal range</span>
        <span>{reference_max} {marker.unit}</span>
      </div>
    </div>
  );
}

function BiomarkerCard({ marker }: { marker: Biomarker }) {
  const cfg = STATUS_CONFIG[marker.status] || STATUS_CONFIG.normal;
  return (
    <div className={`${cfg.bg} border ${cfg.border} rounded-xl p-4`}>
      <div className="flex justify-between items-start">
        <div>
          <p className="text-xs text-gray-400 mb-0.5">{marker.category}</p>
          <p className="font-semibold text-white">{marker.name}</p>
          {marker.short_name && marker.short_name !== marker.name && (
            <p className="text-xs text-gray-500">{marker.short_name}</p>
          )}
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-white">
            {marker.value}
            <span className="text-sm font-normal text-gray-400 ml-1">{marker.unit}</span>
          </p>
          <span className={`text-xs font-semibold ${cfg.text}`}>{cfg.label}</span>
        </div>
      </div>
      <RangeBar marker={marker} />
      {marker.interpretation && (
        <p className="text-xs text-gray-400 mt-2 leading-relaxed">{marker.interpretation}</p>
      )}
    </div>
  );
}

export default function ReportDashboard() {
  const params = useParams();
  const { id, reportId } = params as { id: string; reportId: string };

  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    api.get(`/reports/detail/${reportId}`)
      .then((res) => setReport(res.data))
      .catch(() => setError("Failed to load report"))
      .finally(() => setLoading(false));
  }, [reportId]);

  if (loading) {
    return (
      <div className="bg-gray-950 min-h-screen text-white">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-gray-400">Loading analysis...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="bg-gray-950 min-h-screen text-white">
        <Navbar />
        <div className="p-6 text-red-400">{error || "Report not found"}</div>
      </div>
    );
  }

  const analysis = report.analysis;
  const biomarkers = analysis?.biomarkers || [];

  const categories = ["All", ...Array.from(new Set(biomarkers.map((b) => b.category)))];
  const filtered = activeCategory === "All" ? biomarkers : biomarkers.filter((b) => b.category === activeCategory);

  const counts = {
    normal: biomarkers.filter((b) => b.status === "normal").length,
    high: biomarkers.filter((b) => b.status === "high" || b.status === "critical_high").length,
    low: biomarkers.filter((b) => b.status === "low" || b.status === "critical_low").length,
  };

  const overallCfg = OVERALL_STATUS_CONFIG[analysis?.overall_status || "normal"];

  return (
    <div className="bg-gray-950 min-h-screen text-white">
      <Navbar />

      <div className="p-6 max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 text-gray-400 text-sm mb-1">
              <Link href={`/family/${id}`} className="hover:text-white">← Back to Profile</Link>
            </div>
            <h1 className="text-3xl font-bold">{report.report_name}</h1>
            <p className="text-gray-400 mt-1">
              {report.date && <span>{report.date} · </span>}
              {report.hospital && <span>{report.hospital}</span>}
              {report.doctor && <span> · {report.doctor}</span>}
            </p>
            <p className="text-xs text-gray-600 mt-1">Analysed by: {report.llm_provider}</p>
          </div>
          <div className={`border rounded-xl px-5 py-3 ${overallCfg.bg}`}>
            <p className="text-xs text-gray-400">Overall Status</p>
            <p className={`text-xl font-bold ${overallCfg.color}`}>{overallCfg.label}</p>
          </div>
        </div>

        {/* Flags / Alerts */}
        {analysis?.flags && analysis.flags.length > 0 && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-6">
            <p className="text-red-400 font-semibold mb-2">⚠ Critical Findings</p>
            <ul className="space-y-1">
              {analysis.flags.map((flag, i) => (
                <li key={i} className="text-red-300 text-sm">• {flag}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Summary + Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="md:col-span-2 bg-gray-900 border border-gray-800 rounded-xl p-5">
            <p className="text-gray-400 text-sm mb-2">AI Summary</p>
            <p className="text-gray-200 leading-relaxed">{analysis?.summary || "No summary available."}</p>
          </div>
          <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-5 flex flex-col justify-center">
            <p className="text-3xl font-bold text-green-400">{counts.normal}</p>
            <p className="text-gray-400 text-sm mt-1">Normal</p>
          </div>
          <div className="grid grid-rows-2 gap-4">
            <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-4 flex items-center gap-3">
              <p className="text-2xl font-bold text-orange-400">{counts.high}</p>
              <p className="text-gray-400 text-sm">High</p>
            </div>
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 flex items-center gap-3">
              <p className="text-2xl font-bold text-blue-400">{counts.low}</p>
              <p className="text-gray-400 text-sm">Low</p>
            </div>
          </div>
        </div>

        {/* Category Filter */}
        {categories.length > 1 && (
          <div className="flex gap-2 flex-wrap mb-5">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                  activeCategory === cat
                    ? "bg-blue-600 text-white"
                    : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Biomarkers Grid */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-8">
            {filtered.map((marker, i) => (
              <BiomarkerCard key={i} marker={marker} />
            ))}
          </div>
        ) : (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-8 text-center text-gray-400 mb-8">
            No biomarkers extracted from this report.
          </div>
        )}

        {/* Recommendations */}
        {analysis?.recommendations && analysis.recommendations.length > 0 && (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <h2 className="text-lg font-bold mb-3">Recommendations</h2>
            <ul className="space-y-2">
              {analysis.recommendations.map((rec, i) => (
                <li key={i} className="flex gap-2 text-gray-300 text-sm">
                  <span className="text-blue-400 mt-0.5">✓</span>
                  {rec}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Disclaimer */}
        <p className="text-xs text-gray-600 mt-6 text-center">
          This analysis is AI-generated and for informational purposes only. Always consult a qualified healthcare professional for medical decisions.
        </p>
      </div>
    </div>
  );
}
