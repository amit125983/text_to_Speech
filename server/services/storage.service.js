const axios = require("axios");
const cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

const OPTS = {
  resource_type: "video",
  type: "authenticated",
};

// Upload audio to Cloudinary

function save(buffer, userId) {
  return new Promise((resolve, reject) => {
    const upload = cloudinary.uploader.upload_stream(
      {
        ...OPTS,
        folder: `tts/${userId}`,
      },
      (err, result) => {
        if (err) {
          console.error("CLOUDINARY FULL ERROR:");
          console.dir(err, { depth: null });

          console.log("ERROR PROPERTIES:", {
            message: err.message,
            http_code: err.http_code,
            error: err.error,
            response: err.response,
            headers: err.response?.headers,
            data: err.response?.data,
          });

          return reject(err);
        }

        console.log("CLOUDINARY UPLOAD SUCCESS:", result);
        resolve(result.public_id);
      }
    );

    upload.end(buffer);
  });
}

// Generate signed URL and stream audio
async function stream(publicId) {
  const url = cloudinary.utils.private_download_url(publicId, "mp3", {
    ...OPTS,
    expires_at: Math.floor(Date.now() / 1000) + 300,
  });

  const { data } = await axios.get(url, {
    responseType: "stream",
  });

  return data;
}

// Delete audio from Cloudinary
async function remove(publicId) {
  const result = await cloudinary.uploader.destroy(publicId, OPTS);
  return result;
}

module.exports = {
  save,
  stream,
  remove,
};
