import type { Metadata } from "next";

import { LoginSection } from "@/sections/auth/login-section";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return <LoginSection />;
}
