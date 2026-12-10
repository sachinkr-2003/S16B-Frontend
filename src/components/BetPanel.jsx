export default function BetPanel({
  slot,
  slotState,
  gameState,
  currentMultiplier,
  minBet,
  maxBet,
  presetChips,
  onAmountChange,
  onAutoToggle,
  onAutoValueChange,
  onAction,
}) {
  const { amount, autoEnabled, autoValue, isBetPlaced, isCashedOut, winAmount, cashoutMultiplier, loading } =
    slotState;

  const adjustAmount = (delta) => {
    const next = Math.max(minBet, Math.min(maxBet, Number(amount || minBet) + delta));
    onAmountChange(slot, next);
  };

  const doubleAmount = () => {
    const next = Math.min(maxBet, Number(amount || minBet) * 2);
    onAmountChange(slot, next);
  };

  const halfAmount = () => {
    const next = Math.max(minBet, Math.floor(Number(amount || minBet) / 2));
    onAmountChange(slot, next);
  };

  const fmtAmt = (val, dec = 2) =>
    Number(val || 0).toLocaleString('en-IN', {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec,
    });

  let buttonClass = 'btn-state-bet';
  let buttonTitle = 'BET';
  let buttonSub = `₹${fmtAmt(amount, 2)}`;
  let disabled = loading;

  if (gameState === 'flying' && isBetPlaced && !isCashedOut) {
    buttonClass = 'btn-state-cashout';
    buttonTitle = 'CASH OUT';
    const liveWin = Number(amount || 0) * Number(currentMultiplier || 1);
    buttonSub = `₹${fmtAmt(liveWin, 2)} (${Number(currentMultiplier).toFixed(2)}x)`;
  } else if (gameState === 'betting' && isBetPlaced) {
    buttonClass = 'btn-state-cancel';
    buttonTitle = 'CANCEL';
    buttonSub = `₹${fmtAmt(amount, 0)} Locked`;
  } else if (isCashedOut) {
    buttonClass = 'btn-state-bet';
    disabled = true;
    buttonTitle = 'WON!';
    buttonSub = `+₹${fmtAmt(winAmount, 2)} (${Number(cashoutMultiplier || 1).toFixed(2)}x)`;
  } else if (gameState === 'crashed' && isBetPlaced && !isCashedOut) {
    buttonClass = 'btn-state-cancel';
    disabled = true;
    buttonTitle = 'FLEW AWAY';
    buttonSub = `Lost ₹${fmtAmt(amount, 0)}`;
  }

  return (
    <div className={`bet-control-box ${isBetPlaced && !isCashedOut ? 'slot-active' : ''}`}>
      <div className="d-flex justify-content-between align-items-center gap-1 mb-2">
        <span className="badge bg-dark border border-secondary text-light px-1 px-sm-2 py-1 bet-panel-badge">
          <i className={`fa-solid fa-gamepad me-1 ${slot === 1 ? 'text-warning' : 'text-info'}`}></i>
          <span className="d-none d-sm-inline">BET PANEL </span>#{slot}
        </span>
        <div className="form-check form-switch m-0 d-flex align-items-center gap-1">
          <input
            className="form-check-input m-0"
            type="checkbox"
            id={`autoCashoutToggle_${slot}`}
            checked={autoEnabled}
            disabled={isBetPlaced}
            onChange={(e) => onAutoToggle(slot, e.target.checked)}
          />
          <label className="form-check-label small fw-bold text-secondary mb-0" htmlFor={`autoCashoutToggle_${slot}`}>
            Auto<span className="d-none d-sm-inline"> Cashout</span>
          </label>
        </div>
      </div>

      <div className="row g-1 g-md-2 mb-2 align-items-center">
        <div className="col-12 col-md-6">
          <div className="input-group input-group-sm">
            <button
              className="btn btn-dark border-secondary text-white fw-bold"
              type="button"
              disabled={isBetPlaced}
              onClick={() => adjustAmount(-10)}
            >
              -
            </button>
            <span className="input-group-text bg-dark border-secondary text-warning fw-bold px-2">₹</span>
            <input
              type="number"
              className="form-control bet-input-field"
              value={amount}
              min={minBet}
              max={maxBet}
              step="10"
              disabled={isBetPlaced}
              onChange={(e) => onAmountChange(slot, e.target.value)}
              onBlur={(e) => {
                if (e.target.value === '' || Number(e.target.value) < minBet) {
                  onAmountChange(slot, minBet);
                }
              }}
            />
            <button
              className="btn btn-dark border-secondary text-white fw-bold"
              type="button"
              disabled={isBetPlaced}
              onClick={() => adjustAmount(10)}
            >
              +
            </button>
          </div>
        </div>
        <div className="col-12 col-md-6">
          <div
            className="input-group input-group-sm"
            style={{ opacity: autoEnabled ? '1' : '0.45', pointerEvents: autoEnabled ? 'auto' : 'none' }}
          >
            <span className="input-group-text bg-dark border-secondary text-secondary small fw-bold">AUTO</span>
            <input
              type="number"
              className="form-control bet-input-field"
              value={autoValue}
              min="1.01"
              step="0.10"
              disabled={isBetPlaced}
              onChange={(e) => onAutoValueChange(slot, e.target.value)}
            />
            <span className="input-group-text bg-dark border-secondary text-secondary fw-bold">X</span>
          </div>
        </div>
      </div>

      <div className="row g-1 mb-3">
        {presetChips.map((chip) => {
          const isSelected = Number(amount) === chip;
          return (
            <div key={chip} className="col-4 col-md-2">
              <button
                type="button"
                disabled={isBetPlaced}
                onClick={() => onAmountChange(slot, chip)}
                className={`bet-chip-btn w-100 ${isSelected ? 'active' : ''}`}
              >
                ₹{chip}
              </button>
            </div>
          );
        })}
        <div className="col-4 col-md-2">
          <button
            type="button"
            disabled={isBetPlaced}
            onClick={doubleAmount}
            className="bet-chip-btn bet-chip-double w-100"
            title="Double bet amount (2X)"
          >
            2X
          </button>
        </div>
        <div className="col-4 col-md-2">
          <button
            type="button"
            disabled={isBetPlaced}
            onClick={halfAmount}
            className="bet-chip-btn w-100"
          >
            1/2
          </button>
        </div>
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={() => onAction(slot)}
        className={`btn-action-bet ${buttonClass}`}
      >
        <span>{buttonTitle}</span>
        <span className="sub-amt-label">{buttonSub}</span>
      </button>
    </div>
  );
}
