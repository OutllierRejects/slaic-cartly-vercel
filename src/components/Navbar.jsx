import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.png"; // ensure this exists

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={[
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-white/70 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
          : "bg-transparent",
      ].join(" ")}
    >
      <nav className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <img src={logo} alt="Cartly Logo" className="h-10 w-10 object-contain" />
            <span className="font-extrabold tracking-tight text-xl md:text-2xl">CARTLY</span>
          </Link>

          {/* Center nav (removed Pricing) */}
          <ul className="hidden md:flex items-center gap-8 text-sm font-medium">
            <li><a className="hover:text-lime-600 transition-colors" href="/chat">Chat</a></li>
            <li><a className="hover:text-lime-600 transition-colors" href="#features">Features</a></li>
            <li><a className="hover:text-lime-600 transition-colors" href="#faq">FAQ</a></li>
            <li><a className="hover:text-lime-600 transition-colors" href="#contact">Contact</a></li>
          </ul>

          {/* Right actions */}
          <div className="hidden md:flex items-center gap-3">
            <Link to="/signin" className="px-4 py-2 rounded-md font-semibold hover:text-lime-700 transition-colors">
              Sign in
            </Link>
            <Link
              to="/signin"
              className="px-5 py-2.5 rounded-full font-semibold text-black"
              style={{
                background: "linear-gradient(180deg, #B6FF5C 0%, #7CFF45 100%)",
                boxShadow: "0 8px 18px rgba(124, 255, 69, 0.35), inset 0 1px 0 rgba(255,255,255,0.6)",
              }}
            >
              Get Started
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden inline-flex items-center justify-center h-10 w-10 rounded-md border border-black/10 bg-white/60 backdrop-blur-sm"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            <div className="space-y-1.5">
              <span className={`block h-0.5 w-5 bg-black transition ${open ? "translate-y-2 rotate-45" : ""}`}></span>
              <span className={`block h-0.5 w-5 bg-black transition ${open ? "opacity-0" : ""}`}></span>
              <span className={`block h-0.5 w-5 bg-black transition ${open ? "-translate-y-2 -rotate-45" : ""}`}></span>
            </div>
          </button>
        </div>

        {/* Mobile menu (removed Pricing) */}
        <div className={["md:hidden overflow-hidden transition-[max-height,opacity] duration-300", open ? "max-h-96 opacity-100" : "max-h-0 opacity-0"].join(" ")}>
          <div className="pb-4 pt-2 flex flex-col gap-2">
            <a href="/chat" className="py-2 px-2 rounded hover:bg-lime-50">Chat</a>
            <a href="#features" className="py-2 px-2 rounded hover:bg-lime-50">Features</a>
            <a href="#faq" className="py-2 px-2 rounded hover:bg-lime-50">FAQ</a>
            <a href="#contact" className="py-2 px-2 rounded hover:bg-lime-50">Contact</a>
            <div className="h-px bg-black/10 my-2" />
            <Link to="/signin" className="py-2 px-2 rounded font-semibold">Sign in</Link>
            <Link
              to="/signin"
              className="mt-1 py-2 px-4 rounded-full text-center font-semibold text-black"
              style={{
                background: "linear-gradient(180deg, #B6FF5C 0%, #7CFF45 100%)",
                boxShadow: "0 8px 18px rgba(124, 255, 69, 0.35), inset 0 1px 0 rgba(255,255,255,0.6)",
              }}
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
