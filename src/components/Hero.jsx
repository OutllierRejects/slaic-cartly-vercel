// src/components/Hero.jsx
import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  apiHealth,
  processText,
  processImage,
  normalizeToSupplierCards,
} from "../api/shopping";

export default function Hero() {
  const fileRef = useRef(null);
  const navigate = useNavigate();

  const [apiOK, setApiOK] = useState(null); // null | true | false
  const [goal, setGoal] = useState(
    "Find the cheapest weekly basket (rice, milk powder, eggs) around Colombo"
  );
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [preview, setPreview] = useState([]); // normalized supplier cards

  // check backend health once
  useEffect(() => {
    (async () => {
      try {
        await apiHealth();
        setApiOK(true);
      } catch {
        setApiOK(false);
      }
    })();
  }, []);

  async function handlePlan() {
    setErr("");
    setLoading(true);
    try {
      const res = await processText({ text: goal });
      const cards = normalizeToSupplierCards(res?.data).slice(0, 4);
      setPreview(cards);
      // If you prefer to continue in full chat, uncomment:
      // navigate("/chat", { state: { prefill: goal } });
    } catch (e) {
      setErr(e.message || "Failed to reach API");
      setPreview([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleImageSelected(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr("");
    setLoading(true);
    try {
      const res = await processImage(file); // POST /api/process-image
      const cards = normalizeToSupplierCards(res?.data).slice(0, 4);
      setPreview(cards);
    } catch (e) {
      setErr(e.message || "Image processing failed");
      setPreview([]);
    } finally {
      setLoading(false);
      e.target.value = ""; // reset input
    }
  }

  return (
    <section
      id="hero"
      className="mt-16 h-[90vh] flex flex-col justify-center items-center text-center relative overflow-hidden"
    >
      {/* Background image with grayscale */}
      <img
        src="/main.png" // put main.png in your /public folder
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover grayscale"
      />

      {/* Dark overlay for readability */}
      <div className="absolute inset-0 bg-black/60"></div>

      {/* Content on top */}
      <div className="relative z-10 max-w-4xl px-4">
        {/* API status */}
        {apiOK === false && (
          <div className="mb-3 inline-block rounded-full bg-red-600/90 text-white text-xs font-semibold px-3 py-1">
            Backend offline — check VITE_API_BASE & server
          </div>
        )}
        {apiOK === true && (
          <div className="mb-3 inline-block rounded-full bg-lime-400 text-black text-xs font-semibold px-3 py-1">
            API connected
          </div>
        )}

        <h1 className="text-4xl md:text-6xl font-extrabold text-lime-400 leading-tight">
          GROCERY SHOPPING MADE <br /> SMARTER, CHEAPER & FASTER.
        </h1>
        <p className="mt-4 text-lg text-white">
          Compare prices, track availability, and optimize your shopping across
          multiple vendors — all in one intelligent platform.
        </p>

        {/* Quick planner input */}
        <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_auto]">
          <input
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            className="w-full rounded-md border border-lime-400/50 bg-black/30 text-white placeholder-white/70 px-4 py-3 outline-none focus:ring-2 focus:ring-lime-400"
            placeholder="What do you want to plan? (e.g. best prices for rice, milk, eggs...)"
          />
          <button
            onClick={handlePlan}
            disabled={loading || apiOK === false}
            className="bg-lime-500 px-6 py-3 rounded-md text-black font-semibold disabled:opacity-60"
          >
            {loading ? "Planning..." : "Plan My Shopping"}
          </button>
        </div>

        {/* Secondary actions */}
        <div className="flex gap-4 mt-4 justify-center">
          <button
            onClick={() => fileRef.current?.click()}
            disabled={loading || apiOK === false}
            className="border border-lime-500 px-6 py-3 rounded-md text-lime-400 font-semibold disabled:opacity-60"
          >
            Try with a receipt image
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handleImageSelected}
          />
          <button
            onClick={() => navigate("#features")}
            className="border border-white/40 px-6 py-3 rounded-md text-white/90 font-semibold"
          >
            Explore features
          </button>
        </div>

        {/* Error */}
        {err && <p className="mt-3 text-sm text-red-300">{err}</p>}

        {/* Preview of results (first 4) */}
        {preview.length > 0 && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 text-left">
            {preview.map((s) => (
              <div
                key={s.id}
                className="rounded-xl bg-white/95 text-gray-900 p-4 border border-black/10 shadow-sm"
              >
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-bold text-sm">{s.name}</h4>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-lime-100 text-green-900">
                    ★ {s.rating}
                  </span>
                </div>
                <p className="text-xs text-gray-600 mb-2">
                  {s.city}, {s.country}
                </p>
                <ul className="text-xs space-y-1">
                  <li>
                    <b>Price:</b> ${s.priceMin.toLocaleString()} – $
                    {s.priceMax.toLocaleString()}
                  </li>
                  <li>
                    <b>Lead:</b> {s.leadMin}–{s.leadMax} days
                  </li>
                  <li>
                    <b>MOQ:</b> {s.moq}
                  </li>
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
