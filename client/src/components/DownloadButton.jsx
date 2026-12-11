export default function DownloadButton({ url, fileName = "speech.mp3" }) {
  return (
    <a className="btn" href={url} download={fileName}>
      Download Audio
    </a>
  );
}
