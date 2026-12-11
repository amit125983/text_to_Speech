// // import DownloadButton from "./DownloadButton";

// // export default function AudioPlayer({ url }) {
// //   if (!url) return null;
// //   return (
// //     <div>
// //       <h3>Generated Audio</h3>
// //       <audio controls src={url} style={{ width: "100%" }} />
// //       <DownloadButton url={url} />
// //     </div>
// //   );
// // }

// import { useEffect, useState } from "react";
// import DownloadButton from "./DownloadButton";
// import api from "../services/api";

// export default function AudioPlayer({ url }) {
//   const [audioUrl, setAudioUrl] = useState("");

//   useEffect(() => {
//     if (!url) return;

//     let objectUrl;

//     async function loadAudio() {
//       try {
//         const response = await api.get(url, {
//           responseType: "blob",
//         });

//         objectUrl = URL.createObjectURL(response.data);
//         setAudioUrl(objectUrl);
//       } catch (error) {
//         console.error(
//           "AUDIO LOAD ERROR:",
//           error.response?.status,
//           error.message
//         );
//       }
//     }

//     loadAudio();

//     return () => {
//       if (objectUrl) URL.revokeObjectURL(objectUrl);
//       setAudioUrl("");
//     };
//   }, [url]);

//   if (!url) return null;

//   return (
//     <div>
//       <h3>Generated Audio</h3>

//       {audioUrl && (
//         <>
//           <audio controls src={audioUrl} style={{ width: "100%" }} />

//           <DownloadButton url={audioUrl} />
//         </>
//       )}
//     </div>
//   );
// }

import { useEffect, useState } from "react";
import DownloadButton from "./DownloadButton";
import api from "../services/api";

export default function AudioPlayer({ url }) {
  const [audioUrl, setAudioUrl] = useState("");

  useEffect(() => {
    if (!url) {
      setAudioUrl("");
      return;
    }

    let objectUrl;
    let cancelled = false;

    async function loadAudio() {
      try {
        setAudioUrl("");

        console.log("REQUESTING AUDIO:", url);

        const response = await api.get(url, {
          responseType: "blob",
        });

        objectUrl = URL.createObjectURL(response.data);

        if (!cancelled) {
          setAudioUrl(objectUrl);
          console.log("AUDIO LOADED SUCCESSFULLY");
        } else {
          URL.revokeObjectURL(objectUrl);
        }
      } catch (error) {
        console.error(
          "AUDIO STREAM ERROR:",
          error.response?.status,
          error.message
        );
      }
    }

    loadAudio();

    return () => {
      cancelled = true;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [url]);

  if (!url) return null;

  return (
    <div>
      <h3>Generated Audio</h3>

      {audioUrl ? (
        <>
          <audio controls src={audioUrl} style={{ width: "100%" }} />

          <DownloadButton url={audioUrl} />
        </>
      ) : (
        <p>Loading audio...</p>
      )}
    </div>
  );
}
