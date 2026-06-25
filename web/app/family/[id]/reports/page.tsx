"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import Navbar from "@/app/components/Navbar";

type ReportSummary = {
  id: number;
  report_name: string;
  report_type: string;
  hospital: string;
  doctor: string;
  date: string;
  summary: string;
  overall_status: "normal" | "attention_needed" | "critical";
  biomarker_count: number;
  llm_provider: string;
};

const STATUS_BADGE: Record<string, string> = {
  normal: "bg-green-500/20 text-green-400",
  attention_needed: "bg-yellow-500/20 text-yellow-400",
  critical: "bg-red-500/20 text-red-400",
};

const STATUS_LABEL: Record<string, string> = {
  normal: "Normal",
  attention_needed: "Needs Attention",
  critical: "Critical",
};

export default function ReportsPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [reportName, setReportName] = useState("Blood Test Report");
  const [reportType, setReportType] = useState("Blood Test");
  const [hospital, setHospital] = useState("");
  const [doctor, setDoctor] = useState("");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const [uploading, setUploading] = useState(false);
  const [uploadStep, setUploadStep] = useState<"idle" | "extracting" | "analysing" | "done">("idle");
  const [uploadError, setUploadError] = useState("");

  const [reports, setReports] = useState<ReportSummary[]>([]);

  const fetchReports = () => {
    axios.get(`http://127.0.0.1:8000/reports/${id}`)
      .then((res) => setReports(res.data))
      .catch(console.error);
  };

  useEffect(() => {
    fetchReports();
  }, [id]);

  const handleUpload = async () => {
    if (!file) { setUploadError("Please select a file to upload"); return; }
    if (!reportName) { setUploadError("Report name is required"); return; }

    setUploadError("");
    setUploading(true);
    setUploadStep("extracting");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("report_name", reportName);
    formData.append("report_type", reportType);
    if (hospital) formData.append("hospital", hospital);
    if (doctor) formData.append("doctor", doctor);
    if (date) formData.append("date", date);
    if (notes) formData.append("notes", notes);

    try {
      await new Promise((r) => setTimeout(r, 800));
      setUploadStep("analysing");

      const res = await axios.post(
        `http://127.0.0.1:8000/reports/upload/${id}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      setUploadStep("done");
      await new Promise((r) => setTimeout(r, 500));
      router.push(`/family/${id}/reports/${res.data.id}`);
    } catch (err: any) {
      setUploading(false);
      setUploadStep("idle");
      const detail = err?.response?.data?.detail || "Upload failed. Check your API key and file format.";
      setUploadError(detail);
    }
  };

  const STEP_LABELS = {
    idle: "",
    extracting: "📄 Extracting text from report...",
    analysing: "🧠 AI analysing biomarkers...",
    done: "✅ Done! Redirecting to dashboard...",
  };

  return (
    <div className="bg-gray-950 min-h-screen text-white">
      <Navbar />

      <div className="p-6 max-w-4xl mx-auto">

        <div className="mb-8">
          <div className="text-gray-400 text-sm mb-1">
            <Link href={`/family/${id}`} className="hover:text-white">← Back to Profile</Link>
          </div>
          <h1 className="text-3xl font-bold">Upload Blood Test Report</h1>
          <p className="text-gray-400 mt-1">
            Upload a PDF or image — AI will extract and analyse your biomarkers.
          </p>
        </div>

        {/* Upload Form */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-8">

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="text-sm text-gray-400 block mb-1">Report Name *</label>
              <input
                value={reportName}
                onChange={(e) => setReportName(e.target.value)}
                className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-white outline-none focus:border-blue-500"
                placeholder="Blood Test Report"
                disabled={uploading}
              />
            </div>

            <div>
              <label className="text-sm text-gray-400 block mb-1">Report Type</label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-white outline-none focus:border-blue-500"
                disabled={uploading}
              >
                <option>Blood Test</option>
                <option>Complete Blood Count (CBC)</option>
                <option>Lipid Panel</option>
                <option>Liver Function Test</option>
                <option>Kidney Function Test</option>
                <option>Thyroid Panel</option>
                <option>Metabolic Panel</option>
                <option>Iron Studies</option>
                <option>Vitamin Panel</option>
                <option>General Checkup</option>
              </select>
            </div>

            <div>
              <label className="text-sm text-gray-400 block mb-1">Hospital / Lab</label>
              <input
                value={hospital}
                onChange={(e) => setHospital(e.target.value)}
                className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-white outline-none focus:border-blue-500"
                placeholder="Apollo Hospital"
                disabled={uploading}
              />
            </div>

            <div>
              <label className="text-sm text-gray-400 block mb-1">Doctor</label>
              <input
                value={doctor}
                onChange={(e) => setDoctor(e.target.value)}
                className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-white outline-none focus:border-blue-500"
                placeholder="Dr. Sharma"
                disabled={uploading}
              />
            </div>

            <div>
              <label className="text-sm text-gray-400 block mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-white outline-none focus:border-blue-500"
                disabled={uploading}
              />
            </div>
          </div>

          {/* File Drop Zone */}
          <div className="mb-4">
            <label className="text-sm text-gray-400 block mb-1">Upload Report (PDF or Image) *</label>
            <div className={`border-2 border-dashed rounded-xl p-8 text-center transition ${
              file ? "border-green-500/50 bg-green-500/5" : "border-gray-700 hover:border-gray-600"
            }`}>
              {file ? (
                <div>
                  <p className="text-green-400 font-semibold">📎 {file.name}</p>
                  <p className="text-gray-500 text-sm mt-1">{(file.size / 1024).toFixed(1)} KB</p>
                  {!uploading && (
                    <button onClick={() => setFile(null)} className="text-xs text-gray-500 hover:text-gray-300 mt-2 underline">
                      Remove
                    </button>
                  )}
                </div>
              ) : (
                <label className="cursor-pointer block">
                  <p className="text-gray-400 mb-2">Drop your report here or click to browse</p>
                  <p className="text-xs text-gray-600">Supports: PDF, PNG, JPG, JPEG</p>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    className="hidden"
                    onChange={(e) => { setFile(e.target.files?.[0] || null); setUploadError(""); }}
                  />
                </label>
              )}
            </div>
          </div>

          <div className="mb-5">
            <label className="text-sm text-gray-400 block mb-1">Notes (optional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-white outline-none focus:border-blue-500"
              placeholder="Any additional context..."
              rows={3}
              disabled={uploading}
            />
          </div>

          {uploadError && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-3 mb-4 text-sm">
              {uploadError}
            </div>
          )}

          {uploading && (
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 mb-4 flex items-center gap-3">
              <div className="animate-spin w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full flex-shrink-0" />
              <p className="text-blue-300">{STEP_LABELS[uploadStep]}</p>
            </div>
          )}

          <button
            onClick={handleUpload}
            disabled={uploading || !file}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition text-white font-semibold px-8 py-3 rounded-xl"
          >
            {uploading ? "Analysing..." : "Upload & Analyse"}
          </button>
        </div>

        {/* Past Reports */}
        <div>
          <h2 className="text-xl font-bold mb-4">Past Reports</h2>

          {reports.length === 0 ? (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-8 text-center text-gray-500">
              No reports uploaded yet
            </div>
          ) : (
            <div className="space-y-3">
              {reports.map((r) => (
                <Link key={r.id} href={`/family/${id}/reports/${r.id}`}>
                  <div className="bg-gray-900 border border-gray-800 hover:border-gray-700 transition rounded-xl p-4 cursor-pointer">
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold">{r.report_name}</p>
                          {r.overall_status && (
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_BADGE[r.overall_status] || ""}`}>
                              {STATUS_LABEL[r.overall_status] || r.overall_status}
                            </span>
                          )}
                        </div>
                        <p className="text-gray-400 text-sm">
                          {r.report_type}{r.date && ` · ${r.date}`}{r.hospital && ` · ${r.hospital}`}
                        </p>
                        {r.summary && (
                          <p className="text-gray-500 text-sm mt-1 line-clamp-2">{r.summary}</p>
                        )}
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-2xl font-bold">{r.biomarker_count}</p>
                        <p className="text-gray-500 text-xs">biomarkers</p>
                        <p className="text-blue-400 text-sm mt-2">View →</p>
                      </div>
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
