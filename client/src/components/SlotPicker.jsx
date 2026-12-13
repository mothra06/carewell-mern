// Shows free slots; tells the parent which one was picked via the onSelect prop
export default function SlotPicker({ slots, selected, onSelect, loading }) {
  if (loading) return <p className="muted">Loading free slots…</p>;
  if (!slots.length) return <p className="muted">No free slots on this day. Try another date.</p>;

  return (
    <div className="slots">
      {slots.map((s) => (
        <button
          type="button"
          key={s}
          className={`slot ${selected === s ? 'active' : ''}`}
          onClick={() => onSelect(s)}
        >
          {s}
        </button>
      ))}
    </div>
  );
}
