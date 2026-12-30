type AuthButtonProps = { label: string; onClick: () => void };

export function AuthButton({ label, onClick }: AuthButtonProps) {
  return (
    <button
      type="button"
      className="cursor-pointer rounded border px-4 py-2"
      onClick={onClick}
    >
      {label}
    </button>
  );
}
