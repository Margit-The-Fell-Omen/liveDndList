import styles from './VtmDotRating.module.css';

interface VtmDotRatingProps {
  value: number;
  max?: number;
  label?: string;
  disabled?: boolean;
  onChange?: (value: number) => void;
}

/**
 * A five-dot rating control (0–5). Clicking a dot sets that rating; clicking the last
 * filled dot again steps the rating down, so a rating can be reduced all the way to 0.
 * Without an onChange handler it renders as a read-only display.
 */
export function VtmDotRating({
  value,
  max = 5,
  label,
  disabled = false,
  onChange,
}: VtmDotRatingProps) {
  const filled = Math.max(0, Math.min(max, value));
  const interactive = !!onChange && !disabled;

  return (
    <div className={styles.dots} role="group" aria-label={label ?? 'Dot rating'}>
      {Array.from({length: max}, (_, index) => {
        const dotValue = index + 1;
        const isFilled = dotValue <= filled;
        const className = `${styles.dot} ${isFilled ? styles.dotFilled : ''}`;

        if (!interactive) {
          return <span key={dotValue} className={className} aria-hidden="true"/>;
        }

        return (
          <button
            key={dotValue}
            type="button"
            className={className}
            aria-label={`Set ${label ?? 'rating'} to ${dotValue}`}
            aria-pressed={isFilled}
            onClick={() => onChange?.(filled === dotValue ? dotValue - 1 : dotValue)}
          />
        );
      })}
    </div>
  );
}
