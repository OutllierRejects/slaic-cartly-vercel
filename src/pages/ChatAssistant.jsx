// src/pages/ChatAssistant.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { apiHealth, searchSuppliers, processImage, normalizeToSupplierCards } from "../api/shopping";

/* ===== MUI ICONS ===== */
import AddRounded from "@mui/icons-material/AddRounded";
import MoreVertRounded from "@mui/icons-material/MoreVertRounded";
import SearchRounded from "@mui/icons-material/SearchRounded";
import StarBorderRounded from "@mui/icons-material/StarBorderRounded";
import StarRounded from "@mui/icons-material/StarRounded";
import MicRounded from "@mui/icons-material/MicRounded";
import StopCircleRounded from "@mui/icons-material/StopCircleRounded";
import AttachFileRounded from "@mui/icons-material/AttachFileRounded";
import InsertDriveFileRounded from "@mui/icons-material/InsertDriveFileRounded";
import SendRounded from "@mui/icons-material/SendRounded";
import FilterListRounded from "@mui/icons-material/FilterListRounded";
import SortRounded from "@mui/icons-material/SortRounded";
import CloseRounded from "@mui/icons-material/CloseRounded";
import PlaceRounded from "@mui/icons-material/PlaceRounded";
import PriceChangeRounded from "@mui/icons-material/PriceChangeRounded";
import AccessTimeRounded from "@mui/icons-material/AccessTimeRounded";
import MailOutlineRounded from "@mui/icons-material/MailOutlineRounded";
import Inventory2Rounded from "@mui/icons-material/Inventory2Rounded";
import VerifiedRounded from "@mui/icons-material/VerifiedRounded";
import BuildRounded from "@mui/icons-material/BuildRounded";
import ContactPageRounded from "@mui/icons-material/ContactPageRounded";
import StarRateRounded from "@mui/icons-material/StarRateRounded";

/** Subtle theme */
const C = {
  purple: "#6E40FF",
  purpleSoft: "rgba(110, 64, 255, 0.18)",
};

const LS_KEY = "cartly.chat.v1";

const uid = () => Math.random().toString(36).slice(2, 9);
const loadState = () => { try { return JSON.parse(localStorage.getItem(LS_KEY) || "null"); } catch { return null; } };
const saveState = (state) => localStorage.setItem(LS_KEY, JSON.stringify(state));

function createNewChat(title = "New Chat") {
  return {
    id: uid(),
    title,
    saved: false,
    createdAt: Date.now(),
    messages: [],                 // ✅ no sample messages
    lastResults: [],
    filters: { country: "All", certificate: "", priceMin: "", priceMax: "", moqMax: "" },
    sort: { by: "rating", dir: "desc" },
  };
}

/** 3D Tilt */
function TiltCard({ children, className = "" }) {
  const ref = useRef(null);
  const [style, setStyle] = useState({ transform: "perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0px)" });
  function onMove(e) {
    const el = ref.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    setStyle({ transform: `perspective(900px) rotateX(${(0.5 - py) * 14}deg) rotateY(${(px - 0.5) * 14}deg) translateZ(8px)` });
  }
  function onLeave() {
    setStyle({ transform: "perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0px)", transition: "transform .35s" });
    setTimeout(() => setStyle({ transform: "perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0px)" }), 350);
  }
  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={style}
      className={`transition-transform duration-75 will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}

/** Skeleton card for loading state */
function SkeletonCard() {
  return (
    <div className="rounded-2xl p-4 border border-gray-200 bg-white">
      <div className="h-4 w-2/3 bg-gray-200 rounded animate-pulse mb-2" />
      <div className="h-3 w-1/3 bg-gray-200 rounded animate-pulse mb-3" />
      <div className="space-y-2">
        <div className="h-2 w-full bg-gray-200 rounded animate-pulse" />
        <div className="h-2 w-5/6 bg-gray-200 rounded animate-pulse" />
        <div className="h-2 w-4/6 bg-gray-200 rounded animate-pulse" />
      </div>
      <div className="mt-4 flex gap-2">
        <div className="h-8 w-16 bg-gray-200 rounded-md animate-pulse" />
        <div className="h-8 w-24 bg-gray-200 rounded-md animate-pulse" />
      </div>
    </div>
  );
}

export default function ChatAssistant() {
  const [chats, setChats] = useState(() => {
    const loaded = loadState(); if (loaded?.chats?.length) return loaded.chats;
    return [createNewChat("New Chat")];            // ✅ default is New Chat
  });
  const [activeId, setActiveId] = useState(() => loadState()?.activeId || chats[0]?.id);
  const active = useMemo(() => chats.find((c) => c.id === activeId) || chats[0], [chats, activeId]);

  useEffect(() => saveState({ chats, activeId }), [chats, activeId]);

  const [composer, setComposer] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [showSort, setShowSort] = useState(false);
  const [recErr, setRecErr] = useState("");
  const [apiErr, setApiErr] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [attachments, setAttachments] = useState([]); // {id,name,type,size,url}
  const [apiOK, setApiOK] = useState(null);           // ✅ detect API availability

  const listRef = useRef(null);
  const fileRef = useRef(null);
  const recognitionRef = useRef(null);

  // API health
  useEffect(() => {
    (async () => {
      try { await apiHealth(); setApiOK(true); }
      catch { setApiOK(false); }
    })();
  }, []);

  // Speech recognition (mic)
  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.lang = "en-US";
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (ev) => {
      let final = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        if (ev.results[i].isFinal) final += ev.results[i][0].transcript + " ";
      }
      if (final) setComposer((p) => (p ? `${p} ${final}` : final).trim());
    };
    rec.onerror = (e) => { setRecErr(e.error === "not-allowed" ? "Microphone permission blocked." : `Mic error: ${e.error}`); setIsRecording(false); };
    rec.onend = () => setIsRecording(false);
    recognitionRef.current = rec;
  }, []);

  // ❌ Removed the “auto initial search”. We only search after user action.

  function updateActive(updater) {
    setChats((prev) => prev.map((c) => (c.id === active.id ? updater(c) : c)));
  }

  async function handleSearch(text, opts, chatId) {
    if (!apiOK) { setApiErr(apiOK === false ? "API is offline." : "Checking API…"); return; }
    setApiErr("");
    setIsSearching(true);
    try {
      const results = await searchSuppliers(text, opts?.filters ?? active.filters, opts?.sort ?? active.sort);
      setChats((prev) =>
        prev.map((c) => {
          if (c.id !== (chatId || active.id)) return c;
          const msgText = `Found ${results.length} suppliers. Showing top matches below.`;
          const newMsgs = [...c.messages, { id: uid(), role: "assistant", text: msgText, ts: Date.now(), attachments: [] }];
          return { ...c, lastResults: results, messages: newMsgs };
        })
      );
    } catch (e) {
      setApiErr(e.message || "API error");
    } finally {
      setIsSearching(false);
      setTimeout(() => listRef.current?.scrollTo({ top: 999999, behavior: "smooth" }), 10);
    }
  }

  function handleSend() {
    const text = composer.trim();
    if (!text && attachments.length === 0) return;
    updateActive((c) => ({ ...c, messages: [...c.messages, { id: uid(), role: "user", text, ts: Date.now(), attachments }] }));
    setComposer("");
    setAttachments([]);
    if (text) handleSearch(text);
  }

  function handleNewChat() {
    const nc = createNewChat("New Chat");
    setChats((prev) => [nc, ...prev]); setActiveId(nc.id);
  }
  function handleToggleSaved(chatId) {
    setChats((prev) => prev.map((c) => (c.id === chatId ? { ...c, saved: !c.saved } : c)));
  }
  function handleApplyFilters(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const filters = {
      country: form.get("country"),
      certificate: form.get("certificate"),
      priceMin: form.get("priceMin") || "",
      priceMax: form.get("priceMax") || "",
      moqMax: form.get("moqMax") || "",
    };
    updateActive((c) => ({ ...c, filters })); setShowFilter(false);
    const lastUserText = [...active.messages].reverse().find(m => m.role === "user")?.text;
    if (lastUserText) handleSearch(lastUserText, { filters });
  }
  function handleApplySort(newSort) {
    updateActive((c) => ({ ...c, sort: newSort })); setShowSort(false);
    const lastUserText = [...active.messages].reverse().find(m => m.role === "user")?.text;
    if (lastUserText) handleSearch(lastUserText, { sort: newSort });
  }

  // mic + attach controls
  function toggleMic() {
    const rec = recognitionRef.current;
    if (!rec) { setRecErr("Speech recognition not supported here (try Chrome/Edge over HTTPS)."); return; }
    setRecErr(""); if (isRecording) { rec.stop(); setIsRecording(false); } else { try { rec.start(); setIsRecording(true); } catch { setRecErr("Mic failed to start."); } }
  }

  async function onFilesSelected(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    // Show chips immediately
    const items = files.map((f) => ({ id: uid(), name: f.name, type: f.type, size: f.size, url: URL.createObjectURL(f) }));
    setAttachments((prev) => [...prev, ...items]);
    e.target.value = "";

    // Process FIRST image via backend, then append an assistant message + results
    const img = files[0];
    setApiErr("");
    setIsSearching(true);
    try {
      if (!apiOK) throw new Error("API is offline.");
      const res = await processImage(img); // POST /api/process-image
      const results = normalizeToSupplierCards(res?.data);

      setChats((prev) =>
        prev.map((c) => {
          if (c.id !== active.id) return c;
          const msg = { id: uid(), role: "assistant", text: `Processed your image "${img.name}". Found ${results.length} matches.`, ts: Date.now(), attachments: [] };
          return { ...c, messages: [...c.messages, msg], lastResults: results };
        })
      );
    } catch (err) {
      setApiErr(err.message || "Image processing failed");
    } finally {
      setIsSearching(false);
      setTimeout(() => listRef.current?.scrollTo({ top: 999999, behavior: "smooth" }), 10);
    }
  }

  function removeAttachment(id) { setAttachments((prev) => prev.filter((a) => a.id !== id)); }

  const savedCount = chats.filter((c) => c.saved).length;

  return (
    <div className="flex h-[calc(100vh-64px)] mt-16 bg-gradient-to-br from-white via-gray-50 to-gray-100">
      {/* Sidebar */}
      <aside className="w-80 bg-white border-r border-gray-200 text-gray-900">
        <div className="p-4 flex items-center justify-between border-b border-gray-200">
          <h2 className="font-bold">My Chats</h2>
          <div className="flex items-center gap-1.5">
            <button onClick={handleNewChat} className="rounded-full w-8 h-8 grid place-items-center bg-gray-900 text-white" title="New Chat">
              <AddRounded fontSize="small" />
            </button>
            <button className="rounded-full w-8 h-8 grid place-items-center hover:bg-gray-100" title="More">
              <MoreVertRounded fontSize="small" />
            </button>
          </div>
        </div>

        <div className="px-4 py-3 flex items-center gap-2 text-xs">
          <span className="px-3 py-1 rounded-full bg-gray-900 text-white">CHATS {String(chats.length).padStart(2, "0")}</span>
          <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-700">SAVED {String(savedCount).padStart(2, "0")}</span>
        </div>

        <div className="px-4 pb-2">
          <div className="relative">
            <input
              type="text"
              placeholder="Search..."
              className="w-full pl-9 pr-3 py-2 rounded-md text-sm bg-gray-50 border border-gray-300 focus:border-gray-900 outline-none"
              onChange={(e) => {
                const q = e.target.value.toLowerCase();
                setChats((prev) => prev.map((c) => ({ ...c, hidden: q ? !(`${c.title} ${c.messages?.[0]?.text ?? ""}`.toLowerCase().includes(q)) : false })));
              }}
            />
            <SearchRounded className="absolute left-2 top-2.5 text-gray-500" fontSize="small" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-2">
          {chats.filter((c) => !c.hidden).map((c) => (
            <button
              key={c.id}
              onClick={() => setActiveId(c.id)}
              className={`w-full text-left rounded-xl p-3 transition border ${
                active?.id === c.id ? "border-gray-900 bg-gray-50" : "border-gray-200 hover:bg-gray-50"
              }`}
            >
              <div className="flex justify-between items-center">
                <p className="font-medium truncate">{c.title || "New Chat"}</p>
                <button
                  onClick={(e) => { e.stopPropagation(); handleToggleSaved(c.id); }}
                  className="text-sm"
                  title={c.saved ? "Unsave" : "Save"}
                >
                  {c.saved ? <StarRounded fontSize="small" /> : <StarBorderRounded fontSize="small" />}
                </button>
              </div>
              <p className="text-xs text-gray-500 max-h-9 overflow-hidden">
                {c.messages?.[0]?.text || "Start a conversation…"}
              </p>
            </button>
          ))}
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col">
        <div className="border-b border-gray-200 p-5 font-extrabold text-2xl text-gray-900">
          {active?.title || "New Chat"}
          {apiOK === false && <span className="ml-3 text-xs font-medium text-red-600">(API offline)</span>}
          {apiOK === true && <span className="ml-3 text-xs font-medium text-emerald-600">(API connected)</span>}
        </div>

        {/* Conversation + Results */}
        <div className="flex-1 p-6 space-y-5 overflow-y-auto" ref={listRef}>
          {/* Empty state (no messages yet) */}
          {active?.messages?.length === 0 && (
            <div className="max-w-3xl">
              <div className="rounded-2xl border bg-white p-6 text-gray-700">
                <p className="font-semibold text-gray-900">New Chat</p>
                <p className="text-sm mt-1">
                  Type your goal or attach a receipt image to get started.
                </p>
              </div>
            </div>
          )}

          {/* Messages */}
          {active?.messages?.map((m) => (
            <div key={m.id} className="max-w-3xl">
              <div className={`inline-flex items-start gap-3 rounded-2xl px-4 py-3 shadow-sm border ${
                m.role === "user" ? "bg-white border-gray-300" : "bg-white border-gray-200"
              }`}>
                <MailOutlineRounded fontSize="small" className="text-gray-600" />
                <div>
                  <div className="text-gray-900">{m.text}</div>
                  {m.attachments?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {m.attachments.map((a) => (
                        <a
                          key={a.id}
                          href={a.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs inline-flex items-center gap-1 px-2 py-1 rounded-md border bg-gray-50 hover:bg-gray-100"
                        >
                          <InsertDriveFileRounded fontSize="inherit" /> {a.name}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* Results panel */}
          <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-extrabold text-lg text-gray-900">Top Supplier Matches</h3>
              <div className="flex gap-2 text-sm">
                <button onClick={() => setShowFilter((v) => !v)} className="px-3 py-1 rounded-md border border-gray-300 bg-gray-50">
                  <FilterListRounded fontSize="small" /> <span className="ml-1">Filter</span>
                </button>
                <button
                  onClick={() => setShowSort((v) => !v)}
                  className="px-3 py-1 rounded-md text-white"
                  style={{ background: C.purple }}
                >
                  <SortRounded fontSize="small" /> <span className="ml-1">Sort</span>
                </button>
              </div>
            </div>

            {/* Filters */}
            {showFilter && (
              <form onSubmit={handleApplyFilters} className="grid md:grid-cols-5 gap-3 bg-gray-50 p-3 rounded-lg mb-4">
                <select name="country" defaultValue={active.filters.country} className="border rounded-md px-2 py-2">
                  <option>All</option><option>China</option><option>Vietnam</option><option>Malaysia</option>
                </select>
                <select name="certificate" defaultValue={active.filters.certificate} className="border rounded-md px-2 py-2">
                  <option value="">Any Certificate</option><option>ISO 9001</option><option>CE</option><option>RoHS</option>
                </select>
                <input name="priceMin" defaultValue={active.filters.priceMin} placeholder="Min $" className="border rounded-md px-2 py-2" />
                <input name="priceMax" defaultValue={active.filters.priceMax} placeholder="Max $" className="border rounded-md px-2 py-2" />
                <input name="moqMax" defaultValue={active.filters.moqMax} placeholder="Max MOQ" className="border rounded-md px-2 py-2" />
                <div className="md:col-span-5 flex gap-2">
                  <button type="submit" className="px-4 py-2 rounded-md bg-gray-900 text-white">Apply</button>
                  <button type="button" onClick={() => setShowFilter(false)} className="px-4 py-2 rounded-md border">
                    <CloseRounded fontSize="small" /> Close
                  </button>
                </div>
              </form>
            )}

            {/* Sort */}
            {showSort && (
              <div className="bg-gray-50 p-3 rounded-lg mb-4 flex items-center gap-3 text-sm">
                <span>By:</span>
                <button onClick={() => handleApplySort({ by: "rating", dir: "desc" })} className="px-3 py-1 rounded-md border bg-white">
                  <StarRateRounded fontSize="small" /> Rating ↓
                </button>
                <button onClick={() => handleApplySort({ by: "price", dir: "asc" })} className="px-3 py-1 rounded-md border bg-white">
                  <PriceChangeRounded fontSize="small" /> Price ↑
                </button>
                <button onClick={() => handleApplySort({ by: "lead", dir: "asc" })} className="px-3 py-1 rounded-md border bg-white">
                  <AccessTimeRounded fontSize="small" /> Lead Time ↑
                </button>
                <button onClick={() => setShowSort(false)} className="ml-auto px-3 py-1 rounded-md border">
                  <CloseRounded fontSize="small" /> Close
                </button>
              </div>
            )}

            {/* API error */}
            {apiErr && <div className="text-sm text-red-600 mb-3">{apiErr}</div>}

            {/* Loading state */}
            {isSearching && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
                <SkeletonCard /><SkeletonCard /><SkeletonCard /><SkeletonCard />
              </div>
            )}

            {/* Results */}
            {!isSearching && active?.lastResults?.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
                {active.lastResults.map((s) => (
                  <TiltCard key={s.id}>
                    <div
                      className="rounded-2xl p-4 bg-white border transition-colors"
                      style={{ borderColor: "rgba(0,0,0,0.12)", boxShadow:"0 10px 24px rgba(0,0,0,0.06), 0 2px 8px rgba(0,0,0,0.04)" }}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <h4 className="font-bold text-sm text-gray-900">{s.name}</h4>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: C.purpleSoft, color: "#2d205e" }}>
                          <StarRateRounded fontSize="inherit" style={{ verticalAlign: "text-bottom" }} /> {s.rating}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mb-2 flex items-center gap-1.5">
                        <PlaceRounded fontSize="inherit" /> {s.city}, {s.country}
                      </p>
                      <ul className="text-xs space-y-1 text-gray-800">
                        <li className="flex items-center gap-1.5"><PriceChangeRounded fontSize="inherit" /><b>Price Range</b> ${s.priceMin.toLocaleString()} - ${s.priceMax.toLocaleString()}</li>
                        <li className="flex items-center gap-1.5"><AccessTimeRounded fontSize="inherit" /><b>Lead Time</b> {s.leadMin} - {s.leadMax} Days</li>
                        <li className="flex items-center gap-1.5"><MailOutlineRounded fontSize="inherit" /><b>Response Time</b> {s.respMinH} - {s.respMaxH} Hours</li>
                        <li className="flex items-center gap-1.5"><Inventory2Rounded fontSize="inherit" /><b>MOQ</b> {s.moq} Units</li>
                        <li className="flex items-center gap-1.5"><VerifiedRounded fontSize="inherit" /><b>Supplier Certifications</b> {s.certs.join(", ")}</li>
                        <li className="flex items-center gap-1.5"><BuildRounded fontSize="inherit" /><b>Specialties</b> {s.specs.join(", ")}</li>
                        <li className="flex items-center gap-1.5"><ContactPageRounded fontSize="inherit" /><b>Contact Details</b> Not Provided</li>
                      </ul>
                      <div className="mt-3 flex gap-2">
                        <button className="text-xs px-3 py-1 rounded-md border hover:bg-gray-50">Save</button>
                        <button className="text-xs px-3 py-1 rounded-md text-white" style={{ background: C.purple, boxShadow: "0 10px 26px rgba(110,64,255,.25)" }}>
                          Request Quote
                        </button>
                      </div>
                    </div>
                  </TiltCard>
                ))}
              </div>
            )}

            {/* When there are no results yet */}
            {!isSearching && active?.lastResults?.length === 0 && (
              <div className="text-sm text-gray-500">No results yet — start by sending a message or uploading a receipt.</div>
            )}
          </div>
        </div>

        {/* Composer */}
        <div className="p-4 flex flex-col gap-2 bg-white border-t border-gray-200">
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {attachments.map((a) => (
                <span key={a.id} className="text-xs inline-flex items-center gap-1 px-2 py-1 rounded-md border bg-gray-50">
                  <InsertDriveFileRounded fontSize="inherit" /> {a.name}
                  <button onClick={() => removeAttachment(a.id)} title="Remove" className="ml-1">
                    <CloseRounded fontSize="inherit" />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={toggleMic}
              className={`p-2 rounded-md text-white ${isRecording ? "bg-red-600" : "bg-gray-900 hover:opacity-90"}`}
              title={isRecording ? "Stop recording" : "Start recording"}
            >
              {isRecording ? <StopCircleRounded /> : <MicRounded />}
            </button>

            <input
              type="text"
              value={composer}
              onChange={(e) => setComposer(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
              placeholder="Ask questions, or type / for commands"
              className="flex-1 rounded-md px-3 py-2 bg-gray-50 border border-gray-300 outline-none focus:border-gray-900"
            />

            <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={onFilesSelected} />
            <button onClick={() => fileRef.current?.click()} className="p-2 rounded-md border bg-white hover:bg-gray-50" title="Attach files">
              <AttachFileRounded />
            </button>

            <button onClick={handleSend} className="p-2 rounded-md text-white" style={{ background: C.purple }}>
              <SendRounded />
            </button>
          </div>

          {recErr && <div className="text-xs text-red-600">{recErr}</div>}
          {apiErr && <div className="text-xs text-red-600">{apiErr}</div>}
        </div>
      </main>
    </div>
  );
}
