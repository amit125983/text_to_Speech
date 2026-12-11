const axios = require("axios");

const decode = (s) =>
  s
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");

async function translate(text, target) {
  const { data } = await axios.get("https://api.mymemory.translated.net/get", {
    params: {
      q: text,
      langpair: `en|${target}`,
      de: process.env.MYMEMORY_EMAIL,
    },
    timeout: 10000,
  });
  if (Number(data.responseStatus) !== 200)
    throw new Error(data.responseDetails || "Translation failed");
  return decode(data.responseData.translatedText);
}

module.exports = { translate };
