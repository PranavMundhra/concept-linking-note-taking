import { useState, useEffect, useRef, useCallback } from "react";

// ── tiny uid ──────────────────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2, 10);
const fmt = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const fmtTime = (d) => new Date(d).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

const SUBJECTS = ["Mathematics", "Physics", "Chemistry", "Biology", "History", "Geography", "English", "Computer Science", "Economics", "Other"];
const COLORS = ["#6355d8", "#e85d75", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6", "#f97316", "#06b6d4"];
const TAG_COLORS = { important: "#f87171", revision: "#fbbf24", doubt: "#60a5fa", formula: "#a78bfa", homework: "#34d399" };

const DEFAULT_NOTES = [
  { id: uid(), title: "Newton's Laws of Motion", content: "1st Law: An object at rest stays at rest...\n\n2nd Law: F = ma\n\n3rd Law: For every action there is an equal and opposite reaction.", subject: "Physics", tags: ["formula", "important"], color: "#3b82f6", pinned: true, created: Date.now() - 86400000 * 3, updated: Date.now() - 3600000, wordCount: 24, charCount: 140 },
  { id: uid(), title: "Quadratic Formula", content: "x = (-b ± √(b²-4ac)) / 2a\n\nDiscriminant D = b²-4ac\n- D > 0 → two real roots\n- D = 0 → one real root\n- D < 0 → no real roots", subject: "Mathematics", tags: ["formula", "revision"], color: "#6355d8", pinned: false, created: Date.now() - 86400000 * 1, updated: Date.now() - 7200000, wordCount: 31, charCount: 155 },
  { id: uid(), title: "Photosynthesis Process", content: "6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂\n\nLight reactions occur in thylakoids.\nDark reactions (Calvin cycle) in stroma.", subject: "Biology", tags: ["important", "revision"], color: "#10b981", pinned: false, created: Date.now() - 86400000 * 2, updated: Date.now() - 86400000, wordCount: 22, charCount: 130 },
];

// ── GLOBAL STYLES ─────────────────────────────────────────────
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700&family=Lora:ital,wght@0,500;1,400&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 100%; height: 100%; overflow: hidden; }
    body { font-family: 'Plus Jakarta Sans', sans-serif; background: #0d0d14; color: #e2e8f0; }
    #root, #app { width: 100%; height: 100%; display: flex; }
    ::-webkit-scrollbar { width: 4px; height: 4px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); border-radius: 4px; }
    textarea, input { font-family: inherit; }
    @keyframes slideIn { from { opacity:0; transform:translateX(-12px); } to { opacity:1; transform:translateX(0); } }
    @keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
    @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.5; } }
    @keyframes spin { to { transform: rotate(360deg); } }
    .note-card { transition: transform 0.18s, box-shadow 0.18s, border-color 0.18s; animation: fadeIn 0.25s ease; }
    .note-card:hover { transform: translateY(-2px); }
    .sidebar-item { transition: background 0.15s, color 0.15s; cursor: pointer; }
    .sidebar-item:hover { background: rgba(255,255,255,0.06) !important; }
    .btn { transition: opacity 0.15s, transform 0.12s, background 0.15s; cursor: pointer; border: none; font-family: inherit; }
    .btn:hover { opacity: 0.85; }
    .btn:active { transform: scale(0.97); }
    .tag-pill { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 20px; font-size: 11px; font-weight: 600; letter-spacing: 0.3px; }
    .toolbar-btn { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.08); border-radius: 7px; padding: 6px 10px; color: #94a3b8; cursor: pointer; font-size: 13px; transition: all 0.15s; }
    .toolbar-btn:hover { background: rgba(255,255,255,0.12); color: #e2e8f0; }
    .toolbar-btn.active { background: rgba(99,85,216,0.25); border-color: rgba(99,85,216,0.5); color: #a89ff5; }
    input[type=text], input[type=search], textarea, select {
      background: rgba(255,255,255,0.05);
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 8px; color: #e2e8f0; outline: none;
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    input[type=text]:focus, input[type=search]:focus, textarea:focus, select:focus {
      border-color: rgba(99,85,216,0.6);
      box-shadow: 0 0 0 3px rgba(99,85,216,0.15);
    }
    input::placeholder, textarea::placeholder { color: rgba(255,255,255,0.25); }
    select option { background: #1a1a2e; }
    .modal-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.7); backdrop-filter: blur(6px); z-index: 100; display: flex; align-items: center; justify-content: center; }
    .modal { background: #1a1a2e; border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; padding: 1.75rem; width: 90%; max-width: 480px; animation: fadeIn 0.2s ease; }
    .progress-bar { height: 4px; border-radius: 2px; background: rgba(255,255,255,0.08); overflow: hidden; }
    .progress-fill { height: 100%; border-radius: 2px; transition: width 0.4s ease; }
    .search-highlight { background: rgba(251,191,36,0.3); border-radius: 2px; padding: 0 1px; }
  `}</style>
);

// ── COMPONENTS ────────────────────────────────────────────────

function TagPill({ tag, onRemove }) {
  const color = TAG_COLORS[tag] || "#94a3b8";
  return (
    <span className="tag-pill" style={{ background: color + "22", color, border: `1px solid ${color}44` }}>
      #{tag}
      {onRemove && <span onClick={onRemove} style={{ cursor: "pointer", opacity: 0.7, marginLeft: 2 }}>×</span>}
    </span>
  );
}

function StatCard({ label, value, icon, color = "#6355d8" }) {
  return (
    <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "14px 16px", flex: 1, minWidth: 0 }}>
      <div style={{ fontSize: 20, marginBottom: 6 }}>{icon}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color }}>{value}</div>
      <div style={{ fontSize: 11, color: "#64748b", marginTop: 2, fontWeight: 500 }}>{label}</div>
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────────
export default function FluoriteApp() {
  const [notes, setNotes] = useState(() => {
    try { const s = localStorage.getItem("fluorite_notes"); return s ? JSON.parse(s) : DEFAULT_NOTES; } catch { return DEFAULT_NOTES; }
  });
  const [view, setView] = useState("notes"); // notes | dashboard | trash | todo
  const [activeNote, setActiveNote] = useState(null);
  const [editing, setEditing] = useState(false);
  const [search, setSearch] = useState("");
  const [filterSubject, setFilterSubject] = useState("All");
  const [filterTag, setFilterTag] = useState("All");
  const [sortBy, setSortBy] = useState("updated");
  const [gridView, setGridView] = useState(true);
  const [trash, setTrash] = useState([]);
  const [todos, setTodos] = useState(() => {
    try { const s = localStorage.getItem("fluorite_todos"); return s ? JSON.parse(s) : [
      { id: uid(), text: "Complete Physics chapter 4", done: false, priority: "high", due: "" },
      { id: uid(), text: "Revise Quadratic formulas", done: true, priority: "medium", due: "" },
      { id: uid(), text: "Submit Biology assignment", done: false, priority: "high", due: "" },
    ]; } catch { return []; }
  });
  const [showNewNote, setShowNewNote] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showTagModal, setShowTagModal] = useState(false);
  const [newTag, setNewTag] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editSubject, setEditSubject] = useState("Other");
  const [editColor, setEditColor] = useState("#6355d8");
  const [editTags, setEditTags] = useState([]);
  const [newTodo, setNewTodo] = useState("");
  const [todoPriority, setTodoPriority] = useState("medium");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showStats, setShowStats] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [autoSaveStatus, setAutoSaveStatus] = useState("saved");
  const autoSaveTimer = useRef(null);
  const textareaRef = useRef(null);

  // persist
  useEffect(() => { localStorage.setItem("fluorite_notes", JSON.stringify(notes)); }, [notes]);
  useEffect(() => { localStorage.setItem("fluorite_todos", JSON.stringify(todos)); }, [todos]);

  // auto-save while editing
  useEffect(() => {
    if (!editing || !activeNote) return;
    setAutoSaveStatus("typing");
    clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(() => {
      saveNote();
      setAutoSaveStatus("saved");
    }, 1200);
    return () => clearTimeout(autoSaveTimer.current);
  }, [editTitle, editContent, editSubject, editColor, editTags]);

  const openNote = (note) => {
    setActiveNote(note);
    setEditTitle(note.title);
    setEditContent(note.content);
    setEditSubject(note.subject);
    setEditColor(note.color);
    setEditTags([...note.tags]);
    setEditing(true);
  };

  const saveNote = useCallback(() => {
    if (!activeNote) return;
    const words = editContent.trim().split(/\s+/).filter(Boolean).length;
    setNotes((prev) => prev.map((n) =>
      n.id === activeNote.id
        ? { ...n, title: editTitle || "Untitled", content: editContent, subject: editSubject, color: editColor, tags: editTags, updated: Date.now(), wordCount: words, charCount: editContent.length }
        : n
    ));
    setActiveNote((prev) => prev ? { ...prev, title: editTitle || "Untitled", content: editContent, subject: editSubject, color: editColor, tags: editTags, updated: Date.now() } : prev);
  }, [activeNote, editTitle, editContent, editSubject, editColor, editTags]);

  const createNote = () => {
    const note = { id: uid(), title: "Untitled Note", content: "", subject: "Other", tags: [], color: "#6355d8", pinned: false, created: Date.now(), updated: Date.now(), wordCount: 0, charCount: 0 };
    setNotes((prev) => [note, ...prev]);
    openNote(note);
    setView("notes");
  };

  const deleteNote = (id) => {
    const note = notes.find((n) => n.id === id);
    if (note) setTrash((prev) => [{ ...note, deletedAt: Date.now() }, ...prev]);
    setNotes((prev) => prev.filter((n) => n.id !== id));
    if (activeNote?.id === id) { setActiveNote(null); setEditing(false); }
  };

  const restoreNote = (id) => {
    const note = trash.find((n) => n.id === id);
    if (note) { const { deletedAt, ...rest } = note; setNotes((prev) => [rest, ...prev]); }
    setTrash((prev) => prev.filter((n) => n.id !== id));
  };

  const togglePin = (id) => setNotes((prev) => prev.map((n) => n.id === id ? { ...n, pinned: !n.pinned } : n));

  const duplicateNote = (note) => {
    const dup = { ...note, id: uid(), title: note.title + " (copy)", created: Date.now(), updated: Date.now(), pinned: false };
    setNotes((prev) => [dup, ...prev]);
  };

  const addTodo = () => {
    if (!newTodo.trim()) return;
    setTodos((prev) => [{ id: uid(), text: newTodo.trim(), done: false, priority: todoPriority, due: "", created: Date.now() }, ...prev]);
    setNewTodo("");
  };

  const filtered = notes
    .filter((n) => {
      const q = search.toLowerCase();
      const matchSearch = !q || n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q) || n.subject.toLowerCase().includes(q);
      const matchSubject = filterSubject === "All" || n.subject === filterSubject;
      const matchTag = filterTag === "All" || n.tags.includes(filterTag);
      return matchSearch && matchSubject && matchTag;
    })
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return b.pinned - a.pinned;
      if (sortBy === "updated") return b.updated - a.updated;
      if (sortBy === "created") return b.created - a.created;
      if (sortBy === "title") return a.title.localeCompare(b.title);
      if (sortBy === "subject") return a.subject.localeCompare(b.subject);
      return 0;
    });

  const allTags = [...new Set(notes.flatMap((n) => n.tags))];
  const totalWords = notes.reduce((a, n) => a + (n.wordCount || 0), 0);
  const subjectCounts = SUBJECTS.reduce((acc, s) => { acc[s] = notes.filter((n) => n.subject === s).length; return acc; }, {});

  const insertFormat = (prefix, suffix = "") => {
    const ta = textareaRef.current;
    if (!ta) return;
    const start = ta.selectionStart, end = ta.selectionEnd;
    const sel = editContent.substring(start, end);
    const newVal = editContent.substring(0, start) + prefix + sel + suffix + editContent.substring(end);
    setEditContent(newVal);
    setTimeout(() => { ta.focus(); ta.setSelectionRange(start + prefix.length, end + prefix.length); }, 0);
  };

  // ── SIDEBAR ────────────────────────────────────────────────
  const Sidebar = () => (
    <div style={{ width: sidebarOpen ? 220 : 64, background: "#0d0d14", borderRight: "1px solid rgba(255,255,255,0.06)", display: "flex", flexDirection: "column", transition: "width 0.25s ease", overflow: "hidden", flexShrink: 0 }}>
      {/* Logo */}
      <div style={{ padding: "18px 16px 12px", display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        <div style={{ width: 34, height: 34, borderRadius: 10, background: "linear-gradient(135deg,#6355d8,#8b7cf0)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 16, flexShrink: 0, boxShadow: "0 4px 12px rgba(99,85,216,0.4)" }}>F</div>
        {sidebarOpen && <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: "-0.3px", whiteSpace: "nowrap" }}>Fluorite</span>}
      </div>

      {/* New note btn */}
      <div style={{ padding: "12px 10px 8px" }}>
        <button className="btn" onClick={createNote} style={{ width: "100%", padding: sidebarOpen ? "9px 14px" : "9px", background: "linear-gradient(135deg,#6355d8,#8b7cf0)", color: "#fff", borderRadius: 10, fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: sidebarOpen ? "flex-start" : "center", gap: 8, boxShadow: "0 4px 12px rgba(99,85,216,0.3)" }}>
          <span style={{ fontSize: 16 }}>✏️</span>{sidebarOpen && "New Note"}
        </button>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "4px 10px", overflowY: "auto" }}>
        {[
          { id: "notes", icon: "📝", label: "My Notes", count: notes.length },
          { id: "dashboard", icon: "📊", label: "Dashboard", count: null },
          { id: "todo", icon: "✅", label: "To-Do List", count: todos.filter((t) => !t.done).length },
          { id: "trash", icon: "🗑️", label: "Trash", count: trash.length || null },
        ].map((item) => (
          <div key={item.id} className="sidebar-item" onClick={() => { setView(item.id); setEditing(false); setActiveNote(null); }}
            style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 10px", borderRadius: 9, marginBottom: 2, background: view === item.id ? "rgba(99,85,216,0.18)" : "transparent", color: view === item.id ? "#a89ff5" : "#64748b", justifyContent: sidebarOpen ? "flex-start" : "center" }}>
            <span style={{ fontSize: 16, flexShrink: 0 }}>{item.icon}</span>
            {sidebarOpen && <>
              <span style={{ fontSize: 13, fontWeight: 500, flex: 1 }}>{item.label}</span>
              {item.count != null && <span style={{ fontSize: 10, background: "rgba(255,255,255,0.08)", padding: "1px 6px", borderRadius: 20, fontWeight: 600 }}>{item.count}</span>}
            </>}
          </div>
        ))}

        {sidebarOpen && notes.length > 0 && (
          <>
            <div style={{ fontSize: 10, fontWeight: 700, color: "#334155", padding: "12px 10px 6px", letterSpacing: 1, textTransform: "uppercase" }}>Subjects</div>
            {SUBJECTS.filter((s) => subjectCounts[s] > 0).map((s) => (
              <div key={s} className="sidebar-item" onClick={() => { setFilterSubject(s); setView("notes"); }}
                style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", borderRadius: 9, marginBottom: 1, color: filterSubject === s ? "#a89ff5" : "#475569", background: filterSubject === s ? "rgba(99,85,216,0.12)" : "transparent", fontSize: 12, fontWeight: 500 }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: COLORS[SUBJECTS.indexOf(s) % COLORS.length], flexShrink: 0 }} />
                {s}
                <span style={{ marginLeft: "auto", fontSize: 10, color: "#334155" }}>{subjectCounts[s]}</span>
              </div>
            ))}
          </>
        )}
      </nav>

      {/* Toggle */}
      <div style={{ padding: "10px", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
        <button className="btn" onClick={() => setSidebarOpen((p) => !p)} style={{ width: "100%", padding: "8px", background: "rgba(255,255,255,0.04)", borderRadius: 8, color: "#475569", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {sidebarOpen ? "◀" : "▶"}
        </button>
      </div>
    </div>
  );

  // ── NOTE EDITOR ────────────────────────────────────────────
  const Editor = () => (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", background: "#0f0f1a", overflow: "hidden" }}>
      {/* Toolbar */}
      {!focusMode && (
        <div style={{ padding: "10px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", background: "#0d0d14" }}>
          <select value={editSubject} onChange={(e) => setEditSubject(e.target.value)} style={{ fontSize: 12, padding: "5px 10px", fontWeight: 500 }}>
            {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
          </select>
          <div style={{ width: 1, height: 20, background: "rgba(255,255,255,0.08)", margin: "0 4px" }} />
          {[["**", "**", "B", "bold"], ["_", "_", "I", "italic"], ["`", "`", "</>", "code"], ["# ", "", "H1", "heading"]].map(([p, s, label]) => (
            <button key={label} className="toolbar-btn" onClick={() => insertFormat(p, s)}>{label}</button>
          ))}
          <button className="toolbar-btn" onClick={() => insertFormat("- ")}>• List</button>
          <button className="toolbar-btn" onClick={() => insertFormat("[ ] ")}>☐ Task</button>
          <button className="toolbar-btn" onClick={() => insertFormat("---\n")}>─ HR</button>
          <div style={{ marginLeft: "auto", display: "flex", gap: 6, alignItems: "center" }}>
            <span style={{ fontSize: 11, color: autoSaveStatus === "saved" ? "#34d399" : "#fbbf24", fontWeight: 500 }}>
              {autoSaveStatus === "saved" ? "✓ Saved" : "● Saving…"}
            </span>
            <button className="toolbar-btn" onClick={() => setShowColorPicker((p) => !p)} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 10, height: 10, borderRadius: "50%", background: editColor, display: "inline-block" }} /> Color
            </button>
            <button className="toolbar-btn" onClick={() => setShowTagModal(true)}>🏷️ Tags</button>
            <button className="toolbar-btn" onClick={() => setFocusMode(true)}>⛶ Focus</button>
          </div>
        </div>
      )}

      {/* Color picker dropdown */}
      {showColorPicker && (
        <div style={{ position: "absolute", top: 100, right: 20, background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 12, padding: 12, zIndex: 50, display: "flex", gap: 8, flexWrap: "wrap", width: 180, boxShadow: "0 8px 32px rgba(0,0,0,0.4)" }}>
          {COLORS.map((c) => (
            <div key={c} onClick={() => { setEditColor(c); setShowColorPicker(false); }} style={{ width: 28, height: 28, borderRadius: "50%", background: c, cursor: "pointer", border: editColor === c ? "3px solid #fff" : "3px solid transparent", transition: "border 0.15s" }} />
          ))}
        </div>
      )}

      {/* Title input */}
      <div style={{ padding: "24px 28px 0", borderLeft: `3px solid ${editColor}` }}>
        <input type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)}
          style={{ width: "100%", fontSize: 26, fontWeight: 700, background: "transparent", border: "none", color: "#f1f5f9", letterSpacing: "-0.5px", padding: 0, outline: "none", fontFamily: "'Lora', Georgia, serif" }}
          placeholder="Note title…" />
        <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap", alignItems: "center" }}>
          {editTags.map((t) => <TagPill key={t} tag={t} onRemove={() => setEditTags((prev) => prev.filter((x) => x !== t))} />)}
          <span style={{ fontSize: 11, color: "#334155" }}>{editContent.trim().split(/\s+/).filter(Boolean).length} words · {editContent.length} chars</span>
        </div>
      </div>

      {/* Content textarea */}
      <textarea ref={textareaRef} value={editContent} onChange={(e) => setEditContent(e.target.value)}
        style={{ flex: 1, margin: "16px 28px", padding: 0, background: "transparent", border: "none", color: "#cbd5e1", fontSize: 15, lineHeight: 1.8, resize: "none", outline: "none", fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        placeholder="Start writing your note… Use **bold**, _italic_, `code`, # heading, - list, [ ] task" />

      {/* Focus mode overlay */}
      {focusMode && (
        <div style={{ position: "fixed", inset: 0, background: "#080810", zIndex: 200, display: "flex", flexDirection: "column", padding: "40px 20px" }}>
          <div style={{ maxWidth: 700, margin: "0 auto", width: "100%", flex: 1, display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 24 }}>
              <input type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)}
                style={{ flex: 1, fontSize: 28, fontWeight: 700, background: "transparent", border: "none", color: "#f1f5f9", fontFamily: "'Lora', Georgia, serif", outline: "none", marginRight: 16 }} />
              <button className="btn" onClick={() => setFocusMode(false)} style={{ background: "rgba(255,255,255,0.08)", color: "#94a3b8", borderRadius: 8, padding: "6px 14px", fontSize: 13 }}>Exit Focus</button>
            </div>
            <textarea value={editContent} onChange={(e) => setEditContent(e.target.value)}
              style={{ flex: 1, background: "transparent", border: "none", color: "#cbd5e1", fontSize: 16, lineHeight: 2, resize: "none", outline: "none", fontFamily: "'Plus Jakarta Sans', sans-serif" }} autoFocus />
            <div style={{ textAlign: "center", color: "#1e293b", fontSize: 12, marginTop: 16 }}>
              {editContent.trim().split(/\s+/).filter(Boolean).length} words · {editContent.length} chars
            </div>
          </div>
        </div>
      )}

      {/* Bottom bar */}
      {!focusMode && (
        <div style={{ padding: "10px 20px", borderTop: "1px solid rgba(255,255,255,0.05)", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#0d0d14" }}>
          <span style={{ fontSize: 12, color: "#334155" }}>
            Updated {activeNote ? fmtTime(activeNote.updated) : "—"}
          </span>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn toolbar-btn" onClick={() => { if (activeNote) togglePin(activeNote.id); }}>
              {activeNote?.pinned ? "📌 Pinned" : "📍 Pin"}
            </button>
            <button className="btn toolbar-btn" onClick={() => activeNote && duplicateNote(activeNote)}>⧉ Duplicate</button>
            <button className="btn" onClick={() => activeNote && deleteNote(activeNote.id)}
              style={{ background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.2)", borderRadius: 7, padding: "6px 12px", color: "#f87171", fontSize: 13 }}>🗑️ Delete</button>
          </div>
        </div>
      )}
    </div>
  );

  // ── NOTES LIST ─────────────────────────────────────────────
  const NotesList = () => (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {/* Header */}
      <div style={{ padding: "16px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)", background: "#0d0d14" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, flex: 1 }}>
            {filterSubject !== "All" ? filterSubject : "All Notes"}
            <span style={{ fontSize: 13, fontWeight: 400, color: "#475569", marginLeft: 8 }}>{filtered.length} notes</span>
          </h2>
          <button className="btn toolbar-btn" onClick={() => setGridView((p) => !p)}>{gridView ? "☰ List" : "⊞ Grid"}</button>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ fontSize: 12, padding: "5px 8px" }}>
            {[["updated", "Last Updated"], ["created", "Created"], ["title", "Title A-Z"], ["subject", "Subject"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          {filterSubject !== "All" && <button className="btn toolbar-btn" onClick={() => setFilterSubject("All")}>✕ Clear</button>}
        </div>
        {/* Search */}
        <div style={{ position: "relative" }}>
          <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", fontSize: 14 }}>🔍</span>
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)}
            style={{ width: "100%", padding: "8px 12px 8px 34px", fontSize: 13 }} placeholder="Search notes, content, subjects…" />
        </div>
        {/* Tag filters */}
        {allTags.length > 0 && (
          <div style={{ display: "flex", gap: 6, marginTop: 10, flexWrap: "wrap" }}>
            <span onClick={() => setFilterTag("All")} className="tag-pill" style={{ background: filterTag === "All" ? "rgba(99,85,216,0.3)" : "rgba(255,255,255,0.06)", color: filterTag === "All" ? "#a89ff5" : "#64748b", cursor: "pointer" }}>All</span>
            {allTags.map((t) => (
              <span key={t} onClick={() => setFilterTag(filterTag === t ? "All" : t)} className="tag-pill"
                style={{ background: TAG_COLORS[t] ? TAG_COLORS[t] + (filterTag === t ? "44" : "18") : "rgba(255,255,255,0.06)", color: TAG_COLORS[t] || "#64748b", cursor: "pointer", border: filterTag === t ? `1px solid ${TAG_COLORS[t] || "#64748b"}` : "1px solid transparent" }}>
                #{t}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Grid/List */}
      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px", color: "#334155" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
            <p style={{ fontSize: 15, fontWeight: 500 }}>No notes found</p>
            <p style={{ fontSize: 13, marginTop: 4 }}>Try a different search or create a new note</p>
          </div>
        ) : (
          <div style={{ display: gridView ? "grid" : "flex", gridTemplateColumns: gridView ? "repeat(auto-fill, minmax(220px, 1fr))" : undefined, flexDirection: gridView ? undefined : "column", gap: 12 }}>
            {filtered.map((note) => (
              <div key={note.id} className="note-card" onClick={() => openNote(note)}
                style={{ background: "rgba(255,255,255,0.03)", border: `1px solid rgba(255,255,255,0.07)`, borderTop: `3px solid ${note.color}`, borderRadius: 12, padding: 14, cursor: "pointer", position: "relative", display: gridView ? "flex" : "flex", flexDirection: "column", gap: 8, minHeight: gridView ? 140 : undefined }}>
                {note.pinned && <span style={{ position: "absolute", top: 10, right: 10, fontSize: 13 }}>📌</span>}
                <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 600, fontSize: 14, color: "#e2e8f0", marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{note.title}</p>
                    <p style={{ fontSize: 12, color: "#475569", lineHeight: 1.5, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                      {note.content || "No content"}
                    </p>
                  </div>
                </div>
                <div style={{ marginTop: "auto", display: "flex", flexWrap: "wrap", gap: 4 }}>
                  {note.tags.slice(0, 2).map((t) => <TagPill key={t} tag={t} />)}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 10, color: "#334155", fontWeight: 500 }}>{note.subject}</span>
                  <span style={{ fontSize: 10, color: "#334155" }}>{fmt(note.updated)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // ── DASHBOARD ──────────────────────────────────────────────
  const Dashboard = () => {
    const doneTodos = todos.filter((t) => t.done).length;
    const progress = todos.length ? Math.round((doneTodos / todos.length) * 100) : 0;
    const recentNotes = [...notes].sort((a, b) => b.updated - a.updated).slice(0, 5);
    const subjectsUsed = Object.entries(subjectCounts).filter(([, c]) => c > 0).sort((a, b) => b[1] - a[1]);
    return (
      <div style={{ flex: 1, overflowY: "auto", padding: "24px", background: "#0f0f1a" }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>📊 Dashboard</h2>

        {/* Stats row */}
        <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
          <StatCard label="Total Notes" value={notes.length} icon="📝" color="#8b7cf0" />
          <StatCard label="Total Words" value={totalWords.toLocaleString()} icon="✍️" color="#34d399" />
          <StatCard label="Subjects" value={subjectsUsed.length} icon="📚" color="#60a5fa" />
          <StatCard label="Tasks Done" value={`${doneTodos}/${todos.length}`} icon="✅" color="#fbbf24" />
        </div>

        {/* Task progress */}
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: 18, marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
            <span style={{ fontSize: 14, fontWeight: 600 }}>Task Completion</span>
            <span style={{ fontSize: 14, color: "#fbbf24", fontWeight: 700 }}>{progress}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%`, background: "linear-gradient(90deg,#6355d8,#34d399)" }} />
          </div>
          <p style={{ fontSize: 12, color: "#475569", marginTop: 8 }}>{doneTodos} of {todos.length} tasks completed</p>
        </div>

        {/* Subject breakdown */}
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: 18, marginBottom: 20 }}>
          <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 14 }}>Notes by Subject</p>
          {subjectsUsed.map(([s, c]) => (
            <div key={s} style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 12, color: "#94a3b8" }}>{s}</span>
                <span style={{ fontSize: 12, color: "#64748b" }}>{c} notes</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${(c / notes.length) * 100}%`, background: COLORS[SUBJECTS.indexOf(s) % COLORS.length] }} />
              </div>
            </div>
          ))}
        </div>

        {/* Recent notes */}
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: 18 }}>
          <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 14 }}>Recently Updated</p>
          {recentNotes.map((n) => (
            <div key={n.id} onClick={() => { openNote(n); setView("notes"); }}
              style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.04)", cursor: "pointer" }}>
              <div style={{ width: 4, height: 36, borderRadius: 2, background: n.color, flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n.title}</p>
                <p style={{ fontSize: 11, color: "#475569" }}>{n.subject} · {fmt(n.updated)}</p>
              </div>
              <span style={{ fontSize: 11, color: "#334155" }}>{n.wordCount}w</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ── TODO LIST ──────────────────────────────────────────────
  const TodoList = () => {
    const priorityColor = { high: "#f87171", medium: "#fbbf24", low: "#34d399" };
    const pending = todos.filter((t) => !t.done);
    const done = todos.filter((t) => t.done);
    return (
      <div style={{ flex: 1, overflowY: "auto", padding: 24, background: "#0f0f1a" }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>✅ To-Do List</h2>

        {/* Add task */}
        <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
          <input type="text" value={newTodo} onChange={(e) => setNewTodo(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTodo()}
            style={{ flex: 1, padding: "10px 14px", fontSize: 14 }} placeholder="Add a new task… (Enter to add)" />
          <select value={todoPriority} onChange={(e) => setTodoPriority(e.target.value)} style={{ padding: "10px 10px", fontSize: 13 }}>
            <option value="high">🔴 High</option>
            <option value="medium">🟡 Medium</option>
            <option value="low">🟢 Low</option>
          </select>
          <button className="btn" onClick={addTodo} style={{ padding: "10px 18px", background: "linear-gradient(135deg,#6355d8,#8b7cf0)", color: "#fff", borderRadius: 8, fontSize: 13, fontWeight: 600 }}>Add</button>
        </div>

        {/* Pending */}
        {pending.length > 0 && (
          <>
            <p style={{ fontSize: 12, fontWeight: 700, color: "#334155", marginBottom: 10, letterSpacing: 0.8, textTransform: "uppercase" }}>Pending — {pending.length}</p>
            {pending.map((t) => (
              <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, marginBottom: 8, animation: "fadeIn 0.2s ease" }}>
                <div onClick={() => setTodos((prev) => prev.map((x) => x.id === t.id ? { ...x, done: true } : x))}
                  style={{ width: 20, height: 20, borderRadius: "50%", border: `2px solid ${priorityColor[t.priority]}`, cursor: "pointer", flexShrink: 0, transition: "background 0.15s" }} />
                <span style={{ flex: 1, fontSize: 14, color: "#e2e8f0" }}>{t.text}</span>
                <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 20, background: priorityColor[t.priority] + "22", color: priorityColor[t.priority], fontWeight: 600, textTransform: "uppercase" }}>{t.priority}</span>
                <button className="btn" onClick={() => setTodos((prev) => prev.filter((x) => x.id !== t.id))}
                  style={{ background: "transparent", color: "#475569", fontSize: 16, padding: "0 4px" }}>×</button>
              </div>
            ))}
          </>
        )}

        {/* Done */}
        {done.length > 0 && (
          <>
            <p style={{ fontSize: 12, fontWeight: 700, color: "#334155", margin: "20px 0 10px", letterSpacing: 0.8, textTransform: "uppercase" }}>Completed — {done.length}</p>
            {done.map((t) => (
              <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 16px", background: "rgba(255,255,255,0.02)", borderRadius: 10, marginBottom: 6, opacity: 0.5 }}>
                <div onClick={() => setTodos((prev) => prev.map((x) => x.id === t.id ? { ...x, done: false } : x))}
                  style={{ width: 20, height: 20, borderRadius: "50%", background: "#34d399", border: "2px solid #34d399", cursor: "pointer", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#000", fontWeight: 700 }}>✓</div>
                <span style={{ flex: 1, fontSize: 14, color: "#475569", textDecoration: "line-through" }}>{t.text}</span>
                <button className="btn" onClick={() => setTodos((prev) => prev.filter((x) => x.id !== t.id))}
                  style={{ background: "transparent", color: "#334155", fontSize: 16, padding: "0 4px" }}>×</button>
              </div>
            ))}
            <button className="btn" onClick={() => setTodos((prev) => prev.filter((t) => !t.done))}
              style={{ marginTop: 8, padding: "7px 14px", background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.2)", borderRadius: 8, color: "#f87171", fontSize: 12 }}>Clear Completed</button>
          </>
        )}

        {todos.length === 0 && (
          <div style={{ textAlign: "center", padding: 60, color: "#334155" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🎉</div>
            <p style={{ fontSize: 15 }}>No tasks yet! Add one above.</p>
          </div>
        )}
      </div>
    );
  };

  // ── TRASH ──────────────────────────────────────────────────
  const TrashView = () => (
    <div style={{ flex: 1, overflowY: "auto", padding: 24, background: "#0f0f1a" }}>
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>🗑️ Trash</h2>
      {trash.length === 0 ? (
        <div style={{ textAlign: "center", padding: 60, color: "#334155" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🧹</div>
          <p style={{ fontSize: 15 }}>Trash is empty</p>
        </div>
      ) : (
        <>
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
            <button className="btn" onClick={() => setTrash([])} style={{ padding: "7px 14px", background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.2)", borderRadius: 8, color: "#f87171", fontSize: 12 }}>Empty Trash</button>
          </div>
          {trash.map((n) => (
            <div key={n.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, marginBottom: 8 }}>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 14, fontWeight: 600, color: "#94a3b8" }}>{n.title}</p>
                <p style={{ fontSize: 12, color: "#334155" }}>{n.subject} · Deleted {fmt(n.deletedAt)}</p>
              </div>
              <button className="btn" onClick={() => restoreNote(n.id)} style={{ padding: "6px 12px", background: "rgba(99,85,216,0.15)", border: "1px solid rgba(99,85,216,0.3)", borderRadius: 7, color: "#a89ff5", fontSize: 12 }}>Restore</button>
              <button className="btn" onClick={() => setTrash((prev) => prev.filter((x) => x.id !== n.id))} style={{ padding: "6px 12px", background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.2)", borderRadius: 7, color: "#f87171", fontSize: 12 }}>Delete</button>
            </div>
          ))}
        </>
      )}
    </div>
  );

  // ── TAG MODAL ──────────────────────────────────────────────
  const TagModal = () => (
    <div className="modal-backdrop" onClick={() => setShowTagModal(false)}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>🏷️ Manage Tags</h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
          {Object.keys(TAG_COLORS).map((t) => (
            <span key={t} onClick={() => setEditTags((prev) => prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t])}
              className="tag-pill" style={{ background: TAG_COLORS[t] + (editTags.includes(t) ? "44" : "18"), color: TAG_COLORS[t], cursor: "pointer", border: `1px solid ${TAG_COLORS[t]}${editTags.includes(t) ? "88" : "30"}`, padding: "5px 12px", fontSize: 12 }}>
              #{t} {editTags.includes(t) && "✓"}
            </span>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          <input type="text" value={newTag} onChange={(e) => setNewTag(e.target.value.toLowerCase().replace(/\s/g, ""))}
            onKeyDown={(e) => { if (e.key === "Enter" && newTag) { setEditTags((prev) => [...new Set([...prev, newTag])]); setNewTag(""); } }}
            style={{ flex: 1, padding: "8px 12px", fontSize: 13 }} placeholder="Add custom tag…" />
          <button className="btn" onClick={() => { if (newTag) { setEditTags((prev) => [...new Set([...prev, newTag])]); setNewTag(""); } }}
            style={{ padding: "8px 14px", background: "rgba(99,85,216,0.3)", border: "1px solid rgba(99,85,216,0.4)", borderRadius: 8, color: "#a89ff5", fontSize: 13 }}>Add</button>
        </div>
        <p style={{ fontSize: 12, color: "#475569", marginBottom: 14 }}>Selected: {editTags.length ? editTags.map((t) => `#${t}`).join(", ") : "None"}</p>
        <button className="btn" onClick={() => setShowTagModal(false)} style={{ width: "100%", padding: "10px", background: "linear-gradient(135deg,#6355d8,#8b7cf0)", color: "#fff", borderRadius: 9, fontSize: 14, fontWeight: 600 }}>Done</button>
      </div>
    </div>
  );

  // ── RENDER ─────────────────────────────────────────────────
  return (
    <>
      <GlobalStyles />
      <div style={{ display: "flex", width: "100vw", height: "100vh", overflow: "hidden" }}>
        <Sidebar />
        <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
          {view === "notes" && (
            <>
              <div style={{ width: editing ? 300 : "100%", borderRight: editing ? "1px solid rgba(255,255,255,0.06)" : "none", display: "flex", flexDirection: "column", transition: "width 0.25s ease", minWidth: editing ? 280 : undefined }}>
                <NotesList />
              </div>
              {editing && activeNote && <Editor />}
            </>
          )}
          {view === "dashboard" && <Dashboard />}
          {view === "todo" && <TodoList />}
          {view === "trash" && <TrashView />}
        </div>
      </div>
      {showTagModal && <TagModal />}
    </>
  );
}
