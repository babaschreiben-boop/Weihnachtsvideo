// Schlichte, feine Linien-Symbole (statt Emojis). Farbe kommt von der Schriftfarbe (currentColor).
const pfade: Record<string, React.ReactNode> = {
  stift: (<><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z" /><path d="M13.5 6.5l4 4" /></>),
  film: (<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M7 5v14M17 5v14M3 9.5h4M3 14.5h4M17 9.5h4M17 14.5h4" /></>),
  brief: (<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3.5 6.5l8.5 6.5 8.5-6.5" /></>),
  uhr: (<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.2 2" /></>),
  kamera: (<><path d="M4 8h3l1.6-2.4h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" /><circle cx="12" cy="13" r="3.6" /></>),
  schloss: (<><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></>),
  buch: (<><path d="M12 6.5C10 5 7 4.5 3.5 5v13.5C7 18 10 18.5 12 20c2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z" /><path d="M12 6.5V20" /></>),
  abspielen: <path d="M8 5.5v13l10.5-6.5z" />,
  halt: <rect x="7" y="7" width="10" height="10" rx="1" />,
  laden: <path d="M12 3a9 9 0 1 0 9 9" />,
  stern: <path d="M12 2.5l1.9 6.6 6.6 1.9-6.6 1.9-1.9 6.6-1.9-6.6-6.6-1.9 6.6-1.9z" />,
  geschenk: (<><rect x="3.5" y="9" width="17" height="11" rx="1" /><path d="M2.5 9h19M12 9v11M12 9c-1.5-3.5-5.5-4.5-5.5-2S10 9 12 9zM12 9c1.5-3.5 5.5-4.5 5.5-2S14 9 12 9z" /></>),
};

export type SymbolName = keyof typeof pfade;

export function Symbol({ name, groesse = 24, className }: { name: string; groesse?: number; className?: string }) {
  return (
    <svg
      className={`symbol${name === "laden" ? " symbol-dreht" : ""}${className ? ` ${className}` : ""}`}
      width={groesse}
      height={groesse}
      viewBox="0 0 24 24"
      fill={name === "abspielen" || name === "halt" || name === "stern" ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {pfade[name]}
    </svg>
  );
}
