// const axios = require("axios");

// const decode = (s) =>
//   s
//     .replace(/&#39;/g, "'")
//     .replace(/&quot;/g, '"')
//     .replace(/&amp;/g, "&");

// async function translate(text, target) {
//   const { data } = await axios.get("https://api.mymemory.translated.net/get", {
//     params: {
//       q: text,
//       langpair: `en|${target}`,
//       de: process.env.MYMEMORY_EMAIL,
//     },
//     timeout: 10000,
//   });
//   if (Number(data.responseStatus) !== 200)
//     throw new Error(data.responseDetails || "Translation failed");
//   return decode(data.responseData.translatedText);
// }

// module.exports = { translate };

const axios = require("axios");

const decode = (s) =>
  s
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function viaMyMemory(text, target) {
  const params = { q: text, langpair: `en|${target}` };
  const email = (process.env.MYMEMORY_EMAIL || "").trim();
  if (EMAIL_OK.test(email)) params.de = email; // invalid email is never sent

  const { data } = await axios.get("https://api.mymemory.translated.net/get", {
    params,
    timeout: 10000,
  });
  if (Number(data.responseStatus) !== 200)
    throw new Error(data.responseDetails || "MyMemory failed");
  return decode(data.responseData.translatedText);
}

async function viaGoogle(text, target) {
  const { data } = await axios.get(
    "https://translate.googleapis.com/translate_a/single",
    {
      params: { client: "gtx", sl: "en", tl: target, dt: "t", q: text },
      timeout: 10000,
    }
  );
  return data[0].map((part) => part[0]).join("");
}

async function translate(text, target) {
  try {
    return await viaMyMemory(text, target);
  } catch (err) {
    console.warn("MyMemory failed, trying fallback:", err.message);
    return await viaGoogle(text, target);
  }
}

module.exports = { translate };
