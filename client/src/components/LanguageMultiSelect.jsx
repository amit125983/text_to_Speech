import { useEffect, useRef, useState } from "react";

export default function LanguageMultiSelect({
  languages,
  selected,
  onToggle,
  max,
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close the dropdown when clicking outside
  useEffect(() => {
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const names = languages
    .filter((l) => selected.includes(l.code))
    .map((l) => l.name);

  return (
    <div ref={ref} style={{ position: "relative", textAlign: "left" }}>
      <div style={{ marginBottom: 6 }}>
        <strong>Choose languages</strong> (up to {max}):
      </div>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          width: "100%",
          textAlign: "left",
          background: "#fff",
          color: "#222",
          border: "1px solid #ccc",
          padding: "10px 12px",
          borderRadius: 6,
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <span>{names.length ? names.join(", ") : "Select languages"}</span>
        <span>{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div
          style={{
            position: "absolute",
            zIndex: 10,
            left: 0,
            right: 0,
            background: "#fff",
            color: "#222",
            border: "1px solid #ccc",
            borderRadius: 6,
            marginTop: 4,
            maxHeight: 240,
            overflowY: "auto",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
          }}
        >
          {languages.map((l) => (
            <label
              key={l.code}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-start",
                gap: 10,
                padding: "8px 12px",
                cursor: "pointer",
                width: "100%",
                boxSizing: "border-box",
                textAlign: "left",
              }}
            >
              <input
                type="checkbox"
                checked={selected.includes(l.code)}
                onChange={() => onToggle(l.code)}
                style={{ width: 18, height: 18, margin: 0, flex: "0 0 auto" }}
              />
              <span style={{ flex: 1 }}>{l.name}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
