export default function Signature({ name = "André" }: { name?: string }) {
  return (
    <div className="letter__signature">
      <svg
        viewBox="0 0 200 70"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label={`Assinatura de ${name}`}
        role="img"
      >
        <path
          d="M 15 50 C 20 25, 35 15, 50 30 C 60 40, 55 55, 45 58 C 35 61, 25 52, 30 42 C 35 32, 55 28, 70 38 C 85 48, 80 62, 75 58"
          stroke="var(--ink)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          strokeDasharray="200"
          strokeDashoffset="200"
          style={{
            animation: "draw-signature 1.8s ease forwards 0.3s",
          }}
        />
        <path
          d="M 78 55 C 90 42, 108 38, 118 48 C 125 55, 120 65, 112 64 C 105 63, 102 56, 108 50 C 115 44, 130 46, 138 52 C 145 57, 143 65, 138 63"
          stroke="var(--ink)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          strokeDasharray="180"
          strokeDashoffset="180"
          style={{
            animation: "draw-signature 1.5s ease forwards 1.5s",
          }}
        />
        <path
          d="M 140 60 C 155 45, 170 40, 182 52"
          stroke="var(--ink)"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
          strokeDasharray="80"
          strokeDashoffset="80"
          style={{
            animation: "draw-signature 0.8s ease forwards 2.8s",
          }}
        />
        <style>{`
          @keyframes draw-signature {
            to { stroke-dashoffset: 0; }
          }
        `}</style>
      </svg>
      <div
        style={{
          fontSize: "var(--font-size-sm)",
          color: "var(--ink-light)",
          marginTop: "var(--space-xs)",
          fontStyle: "italic",
        }}
      >
        {name}
      </div>
    </div>
  );
}
