import { CheckIcon, Loader2Icon } from "./Icons.jsx";

export default function ActionButton({ phase, idle, done, variant, type = "button", onClick, disabled }) {
  const cls =
    phase === "done"
      ? "action-btn action-btn-done"
      : variant === "primary"
        ? "action-btn action-btn-primary"
        : "action-btn action-btn-dark";

  return (
    <button type={type} onClick={onClick} disabled={phase !== "idle" || disabled} className={cls}>
      {phase === "loading" && <Loader2Icon size={16} />}
      {phase === "done" && <CheckIcon size={16} />}
      {phase === "idle" ? idle : phase === "loading" ? "Processing…" : done}
    </button>
  );
}
