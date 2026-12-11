import { useEffect, useState } from "react";
import api from "../services/api";

// (sirf login kiye hue user ki apni history)

function HistoryItem({ item, onDelete }) {
  const [src, setSrc] = useState(null);

  // <audio src> token nahi bhej sakta, isliye pehle blob mein fetch karo
  const load = async () => {
    const { data } = await api.get(`/history/${item.id}/audio`, {
      responseType: "blob",
    });
    setSrc(URL.createObjectURL(data));
  };

  const download = async () => {
    const { data } = await api.get(`/history/${item.id}/audio?download=1`, {
      responseType: "blob",
    });
    const url = URL.createObjectURL(data);
    const a = document.createElement("a");
    a.href = url;
    a.download = `speech-${item.id}.mp3`;
    a.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => () => src && URL.revokeObjectURL(src), [src]);

  return (
    <div className="card">
      <p>{item.text}</p>
      <small>
        {item.language} | {new Date(item.createdAt).toLocaleString()}
      </small>
      <div className="row">
        {src ? (
          <audio controls autoPlay src={src} />
        ) : (
          <button onClick={load}>Play</button>
        )}
        <button onClick={download}>Download</button>
        <button className="secondary" onClick={() => onDelete(item.id)}>
          Delete
        </button>
      </div>
    </div>
  );
}

export default function History() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/history")
      .then((r) => setItems(r.data.items))
      .catch(() => setError("Could not load history"));
  }, []);

  const remove = async (id) => {
    await api.delete(`/history/${id}`);
    setItems((list) => list.filter((i) => i.id !== id));
  };

  return (
    <div>
      <h2>My History</h2>
      {error && <p className="error">{error}</p>}
      {!items.length && !error && <p>No speech generated yet.</p>}
      {items.map((i) => (
        <HistoryItem key={i.id} item={i} onDelete={remove} />
      ))}
    </div>
  );
}
