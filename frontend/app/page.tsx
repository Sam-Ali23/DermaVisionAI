"use client";

import { useState, ChangeEvent, FormEvent } from "react";
import axios from "axios";

type PredictionResult = {
  lesion_type: string;
  lesion_confidence: number;
  binary_prediction: string;
  binary_confidence: number;
  input_age: number;
  input_sex: string;
  input_location: string;
  filename: string;
  original_image_url: string;
  mask_url: string;
  overlay_url: string;
};

export default function HomePage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [sex, setSex] = useState("male");
  const [location, setLocation] = useState("back");
  const [duration, setDuration] = useState("");
  const [spreading, setSpreading] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const [result, setResult] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    setFile(selectedFile);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!file) {
      setError("Please upload an image.");
      return;
    }

    if (!age) {
      setError("Please enter age.");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("file", file);
      formData.append("age", age);
      formData.append("sex", sex);
      formData.append("location", location);

      const response = await axios.post<PredictionResult>(
        "http://127.0.0.1:8000/predict",
        formData
      );

      setResult(response.data);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.error || err.message || "Request failed.");
      } else {
        setError("Something went wrong.");
      }
    } finally {
      setLoading(false);
    }
  };

  const riskLabel =
    result?.binary_prediction === "Malignant" ? "High Risk" : "Low Risk";

  const riskStyle =
    result?.binary_prediction === "Malignant"
      ? "bg-red-50 text-red-700 border-red-200"
      : "bg-emerald-50 text-emerald-700 border-emerald-200";

  return (
    <main className="min-h-screen bg-[#f4f8f8] text-slate-800">
      <div className="flex min-h-screen">
        {sidebarOpen && (
          <aside className="hidden lg:flex w-64 flex-col border-r border-slate-200 bg-white px-5 py-6">
            <div className="mb-8">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#dff4f6] text-[#2f8fa3] text-xl font-bold">
                  D
                </div>
                <div>
                  <h1 className="text-lg font-bold text-slate-800">DermAssist</h1>
                  <p className="text-sm text-slate-500">Clinical AI System</p>
                </div>
              </div>
            </div>

            <nav className="space-y-2">
              <div className="rounded-xl bg-[#4fb6c2] px-4 py-3 text-white font-medium">
                Dashboard
              </div>
              <div className="rounded-xl px-4 py-3 text-slate-600 hover:bg-slate-50">
                Patients
              </div>
              <div className="rounded-xl px-4 py-3 text-slate-600 hover:bg-slate-50">
                Reports
              </div>
              <div className="rounded-xl px-4 py-3 text-slate-600 hover:bg-slate-50">
                History
              </div>
              <div className="rounded-xl px-4 py-3 text-slate-600 hover:bg-slate-50">
                Settings
              </div>
            </nav>
          </aside>
        )}

        <section className="flex-1 px-4 py-4 md:px-8 md:py-6">
          <header className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <button
                type="button"
                onClick={() => setSidebarOpen((prev) => !prev)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                {sidebarOpen ? "Hide Menu" : "Show Menu"}
              </button>

              <div>
                <p className="text-sm text-slate-500">Welcome</p>
                <h2 className="text-2xl font-bold text-slate-800">
                  DermAssist Skin Lesion Dashboard
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#eaf7f8] px-4 py-2 text-sm font-medium text-[#2f8fa3]">
                AI Analysis Ready
              </div>
              <div className="h-10 w-10 rounded-full bg-slate-200" />
            </div>
          </header>

          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4">
                <h3 className="text-lg font-bold text-slate-800">Patient Intake</h3>
                <p className="text-sm text-slate-500">
                  Enter patient details and upload a lesion image.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-600">
                    Patient Name
                  </label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ahmed Ali"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-[#4fb6c2] focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-600">
                      Age
                    </label>
                    <input
                      type="number"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="26"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-[#4fb6c2] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-600">
                      Sex
                    </label>
                    <select
                      value={sex}
                      onChange={(e) => setSex(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-[#4fb6c2] focus:bg-white"
                    >
                      <option value="male">male</option>
                      <option value="female">female</option>
                      <option value="unknown">unknown</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-600">
                    Lesion Location
                  </label>
                  <input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. back"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-[#4fb6c2] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-600">
                    When did it appear?
                  </label>
                  <input
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="e.g. 5 months"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-[#4fb6c2] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-600">
                    Is it spreading?
                  </label>
                  <input
                    value={spreading}
                    onChange={(e) => setSpreading(e.target.value)}
                    placeholder="e.g. yes / no"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-[#4fb6c2] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-600">
                    Upload Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-[#2f8fa3] px-4 py-3 font-semibold text-white transition hover:bg-[#267a8a] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Analyzing..." : "Run AI Analysis"}
                </button>

                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                )}
              </form>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4">
                <h3 className="text-lg font-bold text-slate-800">Mole Analysis</h3>
                <p className="text-sm text-slate-500">
                  Original image, predicted mask, and overlay.
                </p>
              </div>

              {!result && !loading && (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center text-slate-500">
                  No analysis yet. Upload an image and run the model.
                </div>
              )}

              {loading && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-16 text-center text-slate-600">
                  Running clinical AI analysis...
                </div>
              )}

              {result && (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <p className="mb-3 text-sm font-medium text-slate-600">Original</p>
                    <div className="flex h-[360px] items-center justify-center rounded-lg bg-white p-2">
                      <img
                        src={result.original_image_url}
                        alt="Original"
                        className="max-h-full max-w-full rounded-lg object-contain"
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <p className="mb-3 text-sm font-medium text-slate-600">Predicted Mask</p>
                    <div className="flex h-[360px] items-center justify-center rounded-lg bg-white p-2">
                      <img
                        src={result.mask_url}
                        alt="Mask"
                        className="max-h-full max-w-full rounded-lg object-contain"
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <p className="mb-3 text-sm font-medium text-slate-600">Overlay</p>
                    <div className="flex h-[360px] items-center justify-center rounded-lg bg-white p-2">
                      <img
                        src={result.overlay_url}
                        alt="Overlay"
                        className="max-h-full max-w-full rounded-lg object-contain"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="mb-4 text-lg font-bold text-slate-800">
                AI-Assisted Assessment
              </h3>

              {!result ? (
                <p className="text-sm text-slate-500">
                  Results will appear here after analysis.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
                  <div className="rounded-xl bg-[#eef8fa] p-4">
                    <p className="text-sm text-slate-500">Lesion Type</p>
                    <p className="mt-1 text-2xl font-bold text-slate-800">
                      {result.lesion_type}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">Diagnosis</p>
                    <p className="mt-1 text-xl font-bold text-slate-800">
                      {result.binary_prediction}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">Lesion Confidence</p>
                    <p className="mt-1 text-xl font-semibold text-slate-800">
                      {(result.lesion_confidence * 100).toFixed(2)}%
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">Binary Confidence</p>
                    <p className="mt-1 text-xl font-semibold text-slate-800">
                      {(result.binary_confidence * 100).toFixed(2)}%
                    </p>
                  </div>

                  <div className={`rounded-xl border p-4 ${riskStyle}`}>
                    <p className="text-sm font-medium">Risk Level</p>
                    <p className="mt-1 text-lg font-bold">{riskLabel}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="mb-4 text-lg font-bold text-slate-800">Case Notes</h3>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="mb-3 text-sm font-semibold text-slate-700">Patient Information</p>
                    <div className="space-y-2 text-sm text-slate-600">
                      <p>Name: {name || "-"}</p>
                      <p>Age: {age || "-"}</p>
                      <p>Sex: {sex || "-"}</p>
                      <p>Location: {location || "-"}</p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="mb-3 text-sm font-semibold text-slate-700">Clinical Notes</p>
                    <div className="space-y-2 text-sm text-slate-600">
                      <p>Appeared: {duration || "-"}</p>
                      <p>Spreading: {spreading || "-"}</p>
                      <p>Uploaded file: {result?.filename || "-"}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="mb-3 text-lg font-bold text-slate-800">Recommendation</h3>
                <p className="text-sm leading-6 text-slate-600">
                  This is an AI-assisted prediction and not a medical diagnosis.
                  Please consult a certified dermatologist before making any
                  clinical decision.
                </p>

                <div className="mt-4 flex flex-wrap gap-3">
                  <button className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700">
                    Generate Report
                  </button>
                  <button className="rounded-xl bg-[#4fb6c2] px-4 py-2 text-sm font-medium text-white">
                    Schedule Follow-up
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}