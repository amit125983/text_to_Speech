import { useEffect, useState } from "react";
import api from "../services/api";
import { getErrorMessage } from "../utils/errors";
import TextInput from "../components/TextInput";
import LanguageSelector from "../components/LanguageSelector";
import VoiceSelector from "../components/VoiceSelector";
import GenerateButton from "../components/GenerateButton";
import AudioPlayer from "../components/AudioPlayer";
import ErrorMessage from "../components/ErrorMessage";

export default function TtsPage() {
  const [text, setText] = useState("");
  const [translated, setTranslated] = useState("");
  const [translating, setTranslating] = useState(false);
  const [languages, setLanguages] = useState([]);
  const [language, setLanguage] = useState("");
  const [voices, setVoices] = useState([]);
  const [voice, setVoice] = useState("");
  const [voicesLoading, setVoicesLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [error, setError] = useState("");

  const isEnglish = language === "en-US";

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

  useEffect(() => () => audioUrl && URL.revokeObjectURL(audioUrl), [audioUrl]);

  // text ya language badle to purana translation hata do
  const changeText = (t) => {
    setText(t);
    setTranslated("");
  };
  const changeLanguage = (code) => {
    setLanguage(code);
    setTranslated("");
  };

  const translate = async () => {
    setError("");
    if (!text.trim()) return setError("Please enter some text.");
    setTranslating(true);
    try {
      const { data } = await api.post("/translate", { text, language });
      setTranslated(data.text);
    } catch (e) {
      setError(await getErrorMessage(e));
    } finally {
      setTranslating(false);
    }
  };

  const generate = async () => {
    setError("");

    const spoken = isEnglish ? text : translated;

    if (!spoken.trim()) {
      return setError(
        isEnglish ? "Please enter some text." : "Click Translate first."
      );
    }

    if (!voice) {
      return setError("Please select a voice.");
    }

    setLoading(true);

    try {
      // Generate audio and save it to Cloudinary
      const { data } = await api.post("/tts", {
        text: spoken,
        language,
        voice,
      });

      if (!data.historyId) {
        throw new Error("History ID was not returned by server.");
      }

      console.log("HISTORY ID:", data.historyId);

      // Play audio through authenticated history streaming API
      setAudioUrl(`/history/${data.historyId}/stream`);
    } catch (e) {
      setError(await getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  const clear = () => {
    setText("");
    setTranslated("");
    setError("");
    setAudioUrl(null);
  };

  return (
    <div>
      <h2>Text to Speech</h2>

      <TextInput value={text} onChange={changeText} />

      <div className="row language-row">
        <LanguageSelector
          languages={languages}
          value={language}
          onChange={changeLanguage}
        />
        {!isEnglish && (
          <button onClick={translate} disabled={translating}>
            {translating ? "Translating..." : "Translate"}
          </button>
        )}
      </div>

      {!isEnglish && translated && (
        <div>
          <label htmlFor="translated">Translated text (you can edit):</label>
          <textarea
            id="translated"
            rows={5}
            value={translated}
            maxLength={500}
            onChange={(e) => setTranslated(e.target.value)}
          />
        </div>
      )}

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
      <AudioPlayer url={audioUrl} />
    </div>
  );
}
