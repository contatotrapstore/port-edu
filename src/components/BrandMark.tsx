/**
 * Marca da EDevsHub: o E e o H numa peça só. A barra do meio do E vira a
 * travessa do H, em azul Tiffany. Substitui o EdevsHub.webp nas páginas do
 * site clássico.
 */
export default function BrandMark({ size = 24, wordmark = true, className = "" }: { size?: number; wordmark?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`} role="img" aria-label="EDevsHub">
      <svg viewBox="0 0 48 48" width={size} height={size} className="shrink-0 text-white" aria-hidden="true">
        <path fill="currentColor" d="M4 4h26l-6 7H11v26h13l6 7H4z" />
        <path fill="currentColor" d="M37 4h7v40h-7z" />
        <path fill="#17cfc0" d="M11 20.5h26v7H11z" />
      </svg>
      {wordmark ? (
        <span className="font-bold tracking-tight text-white" style={{ fontSize: size * 0.72, lineHeight: 1 }}>
          EDevs<span style={{ color: "#17cfc0" }}>Hub</span>
        </span>
      ) : null}
    </span>
  );
}
