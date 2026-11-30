import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import CustomerNav from "@/components/navigation/CustomerNav";

export default async function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user || user.role !== "CUSTOMER") {
    redirect("/api/auth/logout");
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <CustomerNav
        user={{
          name: user.name,
          email: user.email,
          storeProfile: user.storeProfile,
        }}
      />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
