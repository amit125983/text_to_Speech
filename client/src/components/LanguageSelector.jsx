export default function LanguageSelector({ languages, value, onChange }) {
  return (
    <label>
      Choose a Language:
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {languages.map((l) => (
          <option key={l.code} value={l.code}>
            {l.name}
          </option>
        ))}
      </select>
    </label>
  );
}
