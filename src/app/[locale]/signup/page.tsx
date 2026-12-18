import { Suspense } from "react";
import SignupForm from "./SignupForm";
import { isGoogleAuthConfigured, isPhoneAuthConfigured } from "@/lib/social-auth";

// Force dynamic rendering so social-login visibility always reflects the
// current environment variables, instead of being baked in at build time.
export const dynamic = "force-dynamic";

export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <SignupForm social={{ google: isGoogleAuthConfigured(), phone: isPhoneAuthConfigured() }} />
    </Suspense>
  );
}
