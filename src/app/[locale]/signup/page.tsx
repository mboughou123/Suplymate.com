import { Suspense } from "react";
import SignupForm from "./SignupForm";
import { isGoogleAuthConfigured, isPhoneAuthConfigured } from "@/lib/social-auth";

export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <SignupForm social={{ google: isGoogleAuthConfigured(), phone: isPhoneAuthConfigured() }} />
    </Suspense>
  );
}
