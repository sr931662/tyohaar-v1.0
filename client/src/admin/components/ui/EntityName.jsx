/**
 * Shows the name behind an ID, with phone/email underneath for people.
 * Falls back to a short ID while loading or if the record no longer exists.
 */
export default function EntityName({ id, names, contact = true }) {
  if (!id) return '—';
  const entry = names[id];
  if (!entry) return <code style={{ fontSize: 11 }}>{id.slice(0, 8)}</code>;
  const sub = contact ? [entry.phone, entry.email].filter((v) => v && v !== entry.label).join(' · ') : '';
  return (
    <>
      <div>{entry.label}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{sub}</div>}
    </>
  );
}
