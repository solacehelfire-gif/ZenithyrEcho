import { AuthForm } from "@/components/auth/auth-form";

interface AuthPageProps {
  onAuthSuccess: () => void;
}

export default function AuthPage({ onAuthSuccess }: AuthPageProps) {
  return <AuthForm onAuthSuccess={onAuthSuccess} />;
}
