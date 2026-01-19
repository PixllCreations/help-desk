import type React from "react";
import CustomerLayout from "@/app/components/customer-layout";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <CustomerLayout>{children}</CustomerLayout>;
}
