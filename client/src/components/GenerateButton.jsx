export default function GenerateButton({ onClick, loading, disabled }) {
  return (
    <button onClick={onClick} disabled={loading || disabled}>
      {loading ? "Generating..." : "Generate Speech"}
    </button>
  );
}
