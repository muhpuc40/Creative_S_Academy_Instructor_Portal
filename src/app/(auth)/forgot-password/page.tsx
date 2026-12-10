import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/AuthPage";

export const metadata: Metadata = { title: "Reset password" };

export default function Page() {
  return <AuthPage mode="forgot" />;
}
