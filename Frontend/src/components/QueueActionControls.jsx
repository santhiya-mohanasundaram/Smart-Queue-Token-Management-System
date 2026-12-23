import React from 'react';
import { Megaphone, CheckCircle2, SkipForward, RotateCcw } from 'lucide-react';

/**
 * Reusable queue action control bar for staff and admin operators
 * to call next, complete, skip, or recall a patient token.
 */
export function QueueActionControls({
  currentToken,
  waitingCount = 0,
  onCallNext,
  onComplete,
  onSkip,
  onRecall,
}) {
  return (
    <div
      className="queue-controls-bar"
      style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center' }}
    >
      <button
        type="button"
        className="btn btn-primary"
        onClick={onCallNext}
        disabled={waitingCount === 0}
      >
        <Megaphone size={17} />
        <span>Call Next ({waitingCount})</span>
      </button>

      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => currentToken && onComplete?.(currentToken.id)}
        disabled={!currentToken}
      >
        <CheckCircle2 size={17} />
        <span>Mark Completed</span>
      </button>

      <button
        type="button"
        className="btn btn-outline-brown"
        onClick={() => currentToken && onSkip?.(currentToken.id)}
        disabled={!currentToken}
      >
        <SkipForward size={17} />
        <span>Skip Token</span>
      </button>

      {onRecall && (
        <button
          type="button"
          className="btn btn-outline-brown"
          onClick={() => currentToken && onRecall(currentToken.id)}
          disabled={!currentToken}
        >
          <RotateCcw size={17} />
          <span>Recall</span>
        </button>
      )}
    </div>
  );
}
