import { Button } from "@/components/ui/button";

interface GoogleAuthButtonProps {
  label?: string;
  onClick: () => void;
}

export function GoogleAuthButton({
  label = "Continue with Google",
  onClick,
}: GoogleAuthButtonProps) {
  return (
    <Button type="button" variant="secondary" className="w-full" onClick={onClick}>
      <svg
        className="h-4 w-4 shrink-0"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          fill="#EA4335"
          d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.3 14.6 2.4 12 2.4A9.6 9.6 0 0 0 2.4 12 9.6 9.6 0 0 0 12 21.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12Z"
        />
        <path
          fill="#34A853"
          d="M3.5 7.4 6.7 9.7A6 6 0 0 1 12 6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.3 14.6 2.4 12 2.4a9.6 9.6 0 0 0-8.5 5Z"
        />
        <path
          fill="#FBBC05"
          d="M12 21.6c2.5 0 4.6-.8 6.1-2.3l-2.8-2.3c-.8.5-1.9.9-3.3.9-2.6 0-4.7-1.7-5.5-4.1l-3.2 2.5a9.6 9.6 0 0 0 8.7 5.3Z"
        />
        <path
          fill="#4285F4"
          d="M21.2 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.4c-.3 1.4-1.1 2.4-2.1 3l2.8 2.3c1.6-1.5 3.1-3.8 3.1-7.6Z"
        />
      </svg>
      <span>{label}</span>
    </Button>
  );
}
