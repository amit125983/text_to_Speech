export const MAX_CHARS = 500;

export default function TextInput({ value, onChange }) {
  const words = value.trim() ? value.trim().split(/\s+/).length : 0;
  return (
    <div>
      <label htmlFor="text">Enter your text:</label>
      <textarea
        id="text"
        rows={6}
        value={value}
        maxLength={MAX_CHARS}
        onChange={(e) => onChange(e.target.value)}
        placeholder="You can enter your text here..."
      />
      <small>
        Characters: {value.length}/{MAX_CHARS} | Words: {words}
      </small>
    </div>
  );
}
