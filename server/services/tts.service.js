const axios = require("axios");

const BASE = "https://api.elevenlabs.io/v1";

const headers = () => ({
  "xi-api-key": process.env.TTS_API_KEY,
});

async function listVoices() {
  try {
    const { data } = await axios.get(`${BASE}/voices`, {
      headers: headers(),
    });

    return (data.voices || [])
      .filter((v) => v.category === "premade")
      .map((v) => ({
        id: v.voice_id,
        name: v.name,
        gender: v.labels?.gender || "",
      }))
      .slice(0, 10);
  } catch (err) {
    console.error(
      "ELEVENLABS VOICES ERROR:",
      err.response?.data || err.message
    );
    throw err;
  }
}

async function synthesize({ text, voice }) {
  try {
    const { data } = await axios.post(
      `${BASE}/text-to-speech/${voice}`,
      {
        text,
        model_id: "eleven_v3",
      },
      {
        headers: headers(),
        params: {
          output_format: "mp3_44100_128",
        },
        responseType: "arraybuffer",
      }
    );

    return Buffer.from(data);
  } catch (err) {
    const errorData = err.response?.data;

    console.error(
      "ELEVENLABS TTS ERROR:",
      Buffer.isBuffer(errorData)
        ? errorData.toString("utf8")
        : errorData || err.message
    );

    throw err;
  }
}

module.exports = { listVoices, synthesize };
