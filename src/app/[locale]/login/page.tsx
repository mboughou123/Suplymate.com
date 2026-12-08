import { Suspense } from "react";
import LoginForm from "./LoginForm";
import { isGoogleAuthConfigured, isPhoneAuthConfigured } from "@/lib/social-auth";

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <LoginForm social={{ google: isGoogleAuthConfigured(), phone: isPhoneAuthConfigured() }} />
    </Suspense>
  );
}
