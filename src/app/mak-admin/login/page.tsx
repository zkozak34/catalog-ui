import { LoginForm } from "@/components/admin/login-form";
import { turnstileEnabled, turnstileSiteKey } from "@/lib/turnstile";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return <LoginForm siteKey={turnstileEnabled() ? turnstileSiteKey() : undefined} />;
}
