import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/AuthPage";

export const metadata: Metadata = { title: "Join as an instructor" };

export default function Page() {
  return <AuthPage mode="register" />;
}
