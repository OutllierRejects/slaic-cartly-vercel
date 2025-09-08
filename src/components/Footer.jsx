// src/components/Footer.jsx
import React from "react";
import logo from "../assets/logo.png"; // your green shopping bag logo

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-white text-center">
      {/* Top section */}
      <div className="pt-10 pb-24 relative z-10">
        {/* Logo */}
        <div className="mx-auto h-24 w-24 rounded-full grid place-items-center shadow-[0_8px_30px_rgba(0,0,0,.08)]">
          <img
            src={logo}
            alt="Cartly"
            className="h-20 w-20 object-contain drop-shadow-[0_6px_20px_rgba(132,204,22,.45)]"
          />
        </div>

        {/* Tagline */}
        <p className="mt-4 text-[13px] md:text-sm text-gray-700 max-w-xl mx-auto">
          High level experience in web design and development knowledge, producing quality work.
        </p>

        {/* Contact button */}
        <div className="mt-4">
          <a
            href="#contact"
            className="inline-flex items-center justify-center px-6 py-2.5 rounded-full font-semibold text-black"
            style={{
              background: "linear-gradient(180deg, #B6FF5C 0%, #94F22E 100%)",
              boxShadow: "0 12px 26px rgba(148,242,46,.35), inset 0 1px 0 rgba(255,255,255,.7)",
            }}
          >
            Contact Us
          </a>
        </div>

        {/* Social icons row */}
        <ul className="mt-5 flex items-center justify-center gap-4 text-[13px] text-gray-800">
          {["f", "x", "in", "↗", "✉", "▶"].map((glyph, i) => (
            <li key={i}>
              <a
                href="#"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-lime-300/70 bg-white shadow-[0_4px_12px_rgba(0,0,0,.06)] hover:shadow-[0_6px_16px_rgba(0,0,0,.08)] transition font-semibold"
              >
                {glyph}
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* Background waves + gradient layers */}
      <div className="absolute inset-x-0 bottom-0 z-0">
        <svg viewBox="0 0 1440 220" className="w-full" preserveAspectRatio="none">
          {/* back light-green hill */}
          <path
            d="M0 120 C 240 60, 480 180, 720 120 C 960 60, 1200 180, 1440 120 L 1440 220 L 0 220 Z"
            fill="#CFFFB6"
          />
          {/* middle green hill */}
          <path
            d="M0 140 C 240 100, 480 200, 720 140 C 960 100, 1200 200, 1440 140 L 1440 220 L 0 220 Z"
            fill="#A8F078"
          />
          {/* front darker green hill */}
          <path
            d="M0 160 C 240 120, 480 210, 720 160 C 960 120, 1200 210, 1440 160 L 1440 220 L 0 220 Z"
            fill="#7AD63C"
          />
        </svg>
      </div>

      {/* Copyright */}
      <div className="absolute right-3 bottom-2 z-10 text-[10px] text-gray-500 select-none">
        © {new Date().getFullYear()} Cartly
      </div>
    </footer>
  );
}
