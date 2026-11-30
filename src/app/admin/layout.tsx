import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import AdminNav from "@/components/navigation/AdminNav";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user || user.role !== "ADMIN") {
    redirect("/api/auth/logout");
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <AdminNav
        user={{
          name: user.name,
          email: user.email,
          providerProfile: user.providerProfile,
        }}
      />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
