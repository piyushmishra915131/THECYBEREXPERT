export default function BinaryRain() {
  return (
    <div className="binary-rain" aria-hidden="true">
      {Array.from({ length: 16 }, (_, column) => (
        <span
          className="binary-column"
          key={column}
          style={{
            animationDelay: `${column * -1.3}s`,
            animationDuration: `${24 + (column % 5) * 3}s`,
          }}
        >
          {Array.from({ length: 120 }, (_, row) => (row * 13 + column * 7 + row * column) % 2).join("\n")}
        </span>
      ))}
    </div>
  );
}
