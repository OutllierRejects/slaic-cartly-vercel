import React, { useRef } from "react";
import robotImg from "../assets/robot.png";

const features = [
  "PRICE TRANSPARENCY",
  "PRODUCT AVAILABILITY",
  "AI-POWERED BUDGETING",
  "PERSONALIZATION",
  "SMART DELIVERY PLANNING",
  "UNIFIED REWARDS",
];

export default function Features() {
  const dropRef = useRef(null);

  function onEnter() {
    const el = dropRef.current;
    if (!el) return;
    const cs = getComputedStyle(el);
    const current = cs.borderRadius;
    // stop keyframes and freeze current shape
    el.style.animation = "none";
    el.style.borderRadius = current;
    // force reflow
    void el.offsetWidth;
    // slow hover-in to perfect circle
    el.style.transition = "border-radius 3.6s cubic-bezier(.25,.8,.25,1)";
    el.style.borderRadius = "50%";
  }

  function onLeave() {
    const el = dropRef.current;
    if (!el) return;
    const cs = getComputedStyle(el);
    const current = cs.borderRadius;
    el.style.borderRadius = current;
    void el.offsetWidth;
    // quicker hover-out back to base droplet shape
    el.style.transition = "border-radius 2.2s cubic-bezier(.25,.8,.25,1)";
    el.style.borderRadius = "45% 55% 60% 40% / 38% 34% 66% 62%";

    const onEnd = () => {
      // clean up and resume breathing morph
      el.style.transition = "";
      el.style.borderRadius = "";
      el.style.animation = "";
      el.removeEventListener("transitionend", onEnd);
    };
    el.addEventListener("transitionend", onEnd);
  }

  return (
    <section
      id="features"
      className="py-16 px-8 md:px-20 flex flex-col md:flex-row items-center gap-12"
    >
      {/* Left: copy + feature pills (no droplet effect) */}
      <div className="flex-1 max-w-2xl">
        <h2 className="text-2xl md:text-3xl font-bold mb-4">
          WHY CHOOSE SMART SHOPPING ASSISTANT?
        </h2>
        <p className="mb-6 text-gray-700">
          Smart Shopping Assistant is an AI-powered grocery planner designed for
          Sri Lankan households. Our platform combines real-time data,
          personalization, and automation — helping you save money, save time,
          and shop smarter.
        </p>

        <ul className="grid sm:grid-cols-2 gap-3">
          {features.map((text, i) => (
            <li
              key={i}
              className="feature-pill"
              onMouseMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
                e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
              }}
            >
              <span className="feature-pill__label">{text}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Right: same drop size, bigger robot; controlled hover morph */}
      <div className="flex-1 w-full">
        <div className="waterdrop waterdrop--robotXL">
          <div
            ref={dropRef}
            className="drop-inner"
            onMouseEnter={onEnter}
            onMouseLeave={onLeave}
          >
            {/* Robot shadow clipped inside the drop */}
            <img src={robotImg} alt="" aria-hidden="true" className="robot-shadow" />

            {/* Specular highlights (inside) */}
            <span className="spec spec-1" />
            <span className="spec spec-2" />
            <span className="spec spec-3" />
          </div>

          {/* Robot floating above the drop */}
          <img src={robotImg} alt="Robot" className="robot-float" />
        </div>
      </div>
    </section>
  );
}
