export default function VoiceSelector({ voices, value, onChange, loading }) {
  return (
    <label>
      Voice:
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={loading}
      >
        {loading && <option>Loading voices...</option>}
        {voices.map((v) => (
          <option key={v.id} value={v.id}>
            {v.name.split(" - ")[0]}
            {v.gender ? ` (${v.gender})` : ""}
          </option>
        ))}
      </select>
    </label>
  );
}
