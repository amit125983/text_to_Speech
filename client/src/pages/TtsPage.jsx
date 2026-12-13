import { useEffect, useState } from "react";
import api from "../services/api";
import { getErrorMessage } from "../utils/errors";
import TextInput from "../components/TextInput";
import LanguageSelector from "../components/LanguageSelector";
import VoiceSelector from "../components/VoiceSelector";
import GenerateButton from "../components/GenerateButton";
import ErrorMessage from "../components/ErrorMessage";
import ResultCard from "../components/ResultCard";

const decode = (s) =>
  s
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");

async function viaGoogle(text, target) {
  const url =
    "https://translate.googleapis.com/translate_a/single" +
    `?client=gtx&sl=en&tl=${target}&dt=t&q=${encodeURIComponent(text)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Google translate failed (${res.status})`);
  const data = await res.json();
  return data[0].map((part) => part[0]).join("");
}

async function viaMyMemory(text, target) {
  const url =
    "https://api.mymemory.translated.net/get" +
    `?q=${encodeURIComponent(text)}&langpair=en|${target}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Translation failed (${res.status})`);
  const data = await res.json();
  if (Number(data.responseStatus) !== 200) {
    throw new Error(data.responseDetails || "Translation failed");
  }
  return decode(data.responseData.translatedText);
}

// Translate in the browser so the request uses the user's own IP
async function translateInBrowser(text, code) {
  const target = code.split("-")[0];
  try {
    return await viaGoogle(text, target);
  } catch {
    return await viaMyMemory(text, target);
  }
}

export default function TtsPage() {
  const [text, setText] = useState("");
  const [languages, setLanguages] = useState([]);
  const [language, setLanguage] = useState("");
  const [voices, setVoices] = useState([]);
  const [voice, setVoice] = useState("");
  const [voicesLoading, setVoicesLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/languages")
      .then((r) => {
        setLanguages(r.data.languages);
        setLanguage(r.data.languages[0]?.code || "");
      })
      .catch(async (e) => setError(await getErrorMessage(e)));
  }, []);

  useEffect(() => {
    if (!languages.length) return;
    setVoicesLoading(true);
    api
      .get("/voices", { params: { language: languages[0].code } })
      .then((r) => {
        setVoices(r.data.voices);
        setVoice(r.data.voices[0]?.id || "");
      })
      .catch(async (e) => setError(await getErrorMessage(e)))
      .finally(() => setVoicesLoading(false));
  }, [languages]);

  const nameOf = (code) => languages.find((l) => l.code === code)?.name || code;

  const patchResult = (patch) =>
    setResult((prev) => (prev ? { ...prev, ...patch } : prev));

  const generate = async () => {
    setError("");
    if (!text.trim()) return setError("Please enter some text.");
    if (!language) return setError("Please select a language.");
    if (!voice) return setError("Please select a voice.");

    const code = language;
    setLoading(true);
    setResult({
      code,
      name: nameOf(code),
      status: "pending",
      text: "",
      historyId: null,
      error: "",
    });

    try {
      let spoken = text.trim();

      if (code !== "en-US") {
        patchResult({ status: "translating" });
        spoken = (await translateInBrowser(spoken, code)).slice(0, 500);
      }

      patchResult({ text: spoken, status: "generating" });

      const { data } = await api.post("/tts", {
        text: spoken,
        language: code,
        voice,
      });

      if (!data.historyId) throw new Error("History ID was not returned.");

      patchResult({ status: "done", historyId: data.historyId });
    } catch (e) {
      const msg = e.response ? await getErrorMessage(e) : e.message;
      patchResult({ status: "error", error: msg });
    } finally {
      setLoading(false);
    }
  };

  const clear = () => {
    setText("");
    setResult(null);
    setError("");
  };

  return (
    <div>
      <h2>Text to Speech</h2>

      <TextInput value={text} onChange={setText} />

      <div className="row language-row">
        <LanguageSelector
          languages={languages}
          value={language}
          onChange={setLanguage}
        />
      </div>

      <div className="row">
        <VoiceSelector
          voices={voices}
          value={voice}
          onChange={setVoice}
          loading={voicesLoading}
        />
      </div>

      <div className="row">
        <GenerateButton
          onClick={generate}
          loading={loading}
          disabled={!voice}
        />
        <button className="secondary" onClick={clear}>
          Clear
        </button>
      </div>

      <ErrorMessage message={error} />

      {result && <ResultCard key={result.code} item={result} />}
    </div>
  );
}
