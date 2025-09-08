// src/components/FAQ.jsx
import React, { useState } from "react";
import { Link } from "react-router-dom";

const faqs = [
  { q: "Are my loyalty points safe?",
    a: "Yes, all integrations are secure, and your rewards are applied automatically." },
  { q: "Do I need to shop only from big supermarkets?",
    a: "No, you can shop across supermarkets, local stores, and online vendors." },
  { q: "How does the app know my preferences?",
    a: "The system learns from your shopping history and the preferences you set." },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="faq" className="py-16 px-8 md:px-20">
      <div className="grid md:grid-cols-[1fr,1.6fr] gap-8 items-start">
        {/* Left: title + single Chat CTA (under the title) */}
        <div>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-gray-900">
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-gray-600">
            These questions have been asked by customers in your area:
          </p>

          {/* Only one button that goes to Chat */}
          <Link
            to="/chat"
            className="inline-flex items-center gap-2 mt-6 px-5 py-3 rounded-full font-semibold text-black"
            style={{
              background: "linear-gradient(180deg, #B6FF5C 0%, #94F22E 100%)",
              boxShadow:
                "0 10px 20px rgba(148,242,46,.35), inset 0 1px 0 rgba(255,255,255,.7)",
            }}
          >
            Ask A Question
            <span className="text-xl leading-none">›</span>
          </Link>
        </div>

        {/* Right: FAQ list (no icons, no extra actions) */}
        <div className="space-y-4">
          {faqs.map((item, i) => {
            const open = openIndex === i;
            return (
              <div
                key={i}
                className={[
                  "rounded-xl border bg-lime-200/70 transition-shadow",
                  open ? "shadow-[0_6px_18px_rgba(0,0,0,0.12)]" : "shadow-sm",
                  "border-black/30",
                ].join(" ")}
              >
                <button
                  className="w-full text-left px-6 py-4 font-semibold text-gray-900"
                  onClick={() => setOpenIndex(open ? -1 : i)}
                  aria-expanded={open}
                >
                  {item.q}
                </button>

                <div
                  className={[
                    "grid transition-[grid-template-rows] duration-300 ease-out",
                    open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                  ].join(" ")}
                >
                  <div className="overflow-hidden">
                    <div className="px-6 pb-4 text-gray-700">
                      {item.a}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
