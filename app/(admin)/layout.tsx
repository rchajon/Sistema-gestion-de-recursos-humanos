import { AppShell } from "@/components/app-shell";
import { getSession } from "@/actions/auth.actions";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  return <AppShell session={session}>{children}</AppShell>;
}
