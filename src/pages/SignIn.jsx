// src/pages/SignIn.jsx
import React from "react";
import { Link } from "react-router-dom";

export default function SignIn() {
  return (
    <section className="relative mt-16 min-h-[calc(100vh-64px)] overflow-hidden">
      {/* Background video with grayscale filter */}
      <video
        autoPlay
        loop
        muted
        playsInline
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover"
        // Black & white + slight scale to avoid edge clipping
        style={{ filter: "grayscale(100%)", transform: "scale(1.06)" }}
      >
        <source src="/sign.mp4" type="video/mp4" />
      </video>

      {/* Subtle overlay for legibility */}
      <div className="absolute inset-0 bg-black/30" />

      {/* Content */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 md:px-6 py-10">
        <div className="mx-auto w-full max-w-md rounded-2xl border border-white/20 bg-white/80 backdrop-blur-md shadow-xl">
          <div className="p-6 md:p-8">
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-gray-900">
              Sign in
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Welcome back to <span className="font-semibold">CARTLY</span>.
            </p>

            <form
              className="mt-6 space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                // handle sign-in
              }}
            >
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 outline-none focus:border-gray-900"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-medium text-gray-700">
                    Password
                  </label>
                  <Link
                    to="/forgot"
                    className="text-xs font-medium text-gray-700 hover:underline"
                  >
                    Forgot?
                  </Link>
                </div>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 outline-none focus:border-gray-900"
                />
              </div>

              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-2 text-sm text-gray-700">
                  <input type="checkbox" className="h-4 w-4 rounded border-gray-300" />
                  Remember me
                </label>
                <Link to="/signup" className="text-sm font-semibold text-gray-900 hover:underline">
                  Create account
                </Link>
              </div>

              <button
                type="submit"
                className="w-full rounded-lg py-2.5 font-semibold text-white"
                style={{ background: "#6E40FF" }}
              >
                Sign in
              </button>
            </form>

            <p className="mt-4 text-xs text-gray-600">
              By signing in, you agree to our Terms & Privacy.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
