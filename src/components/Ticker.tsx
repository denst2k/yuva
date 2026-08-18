type Props = { items: readonly string[]; variant?: 'a' | 'b' };

export default function Ticker({ items, variant = 'a' }: Props) {
  const line = `${items.join(' ★ ')} ★ `.repeat(4);
  return (
    <div className={`ticker${variant === 'b' ? ' b' : ''}`} aria-hidden="true">
      <div className="tr">
        <span>{line}</span>
        <span>{line}</span>
      </div>
    </div>
  );
}
