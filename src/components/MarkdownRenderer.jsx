const renderInline = (text) => {
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);

  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index} className="font-semibold text-white">{part.slice(2, -2)}</strong>;
    }

    return part;
  });
};

export default function MarkdownRenderer({ content, className = "" }) {
  const lines = String(content || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (!lines.length) return null;

  return (
    <div className={`space-y-3 text-sm leading-7 text-slate-200 sm:text-base ${className}`}>
      {lines.map((line, index) => {
        if (line.startsWith("### ")) {
          return <h4 key={index} className="pt-2 text-base font-bold text-white">{renderInline(line.slice(4))}</h4>;
        }

        if (line.startsWith("## ")) {
          return <h3 key={index} className="pt-3 text-lg font-bold text-white">{renderInline(line.slice(3))}</h3>;
        }

        if (line.startsWith("# ")) {
          return <h2 key={index} className="pt-3 text-xl font-bold text-white">{renderInline(line.slice(2))}</h2>;
        }

        if (/^[-*]\s+/.test(line)) {
          return (
            <div key={index} className="flex gap-3">
              <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300" />
              <p>{renderInline(line.replace(/^[-*]\s+/, ""))}</p>
            </div>
          );
        }

        if (/^\d+\.\s+/.test(line)) {
          return (
            <div key={index} className="flex gap-3">
              <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-xs font-bold text-cyan-200">
                {line.match(/^(\d+)\./)?.[1]}
              </span>
              <p>{renderInline(line.replace(/^\d+\.\s+/, ""))}</p>
            </div>
          );
        }

        return <p key={index}>{renderInline(line)}</p>;
      })}
    </div>
  );
}
