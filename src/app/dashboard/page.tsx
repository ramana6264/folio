import { redirect } from "next/navigation";
import { getSessionFromCookies } from "@/lib/auth";
import { DashboardClient } from "@/components/books/DashboardClient";

export default async function DashboardPage() {
  const session = await getSessionFromCookies();
  if (!session) {
    redirect("/login");
  }

  return (
    <DashboardClient
      user={{
        id: session.userId,
        name: session.name,
        email: session.email,
      }}
    />
  );
}
