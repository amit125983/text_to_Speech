import { useEffect, useState } from "react";
import api from "../services/api";

const LABELS = {
  pending: "Waiting...",
  translating: "Translating...",
  generating: "Generating audio...",
  done: "Done",
  error: "Failed",
};

export default function ResultCard({ item }) {
  const [url, setUrl] = useState(null);
  const [audioError, setAudioError] = useState("");

  // Load the audio through the authenticated stream endpoint
  useEffect(() => {
    if (item.status !== "done" || !item.historyId) return;

    let objectUrl = null;
    let cancelled = false;

    api
      .get(`/history/${item.historyId}/stream`, { responseType: "blob" })
      .then((r) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(r.data);
        setUrl(objectUrl);
      })
      .catch(() => setAudioError("Could not load audio."));

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [item.status, item.historyId]);

  return (
    <div
      style={{
        border: "1px solid #ddd",
        borderRadius: 8,
        padding: 12,
        margin: "12px 0",
        textAlign: "left",
      }}
    >
      <strong>{item.name}</strong>{" "}
      <span style={{ color: item.status === "error" ? "#c0392b" : "#666" }}>
        — {LABELS[item.status]}
      </span>
      {item.text && <p style={{ margin: "8px 0" }}>{item.text}</p>}
      {item.status === "error" && (
        <p style={{ color: "#c0392b", margin: "8px 0" }}>{item.error}</p>
      )}
      {audioError && <p style={{ color: "#c0392b" }}>{audioError}</p>}
      {url && (
        <>
          <audio controls src={url} style={{ width: "100%" }} />
          <div style={{ marginTop: 8 }}>
            <a href={url} download={`speech-${item.code}.mp3`}>
              Download Audio
            </a>
          </div>
        </>
      )}
    </div>
  );
}
