import { requireAdmin } from "@/lib/server-utils";
import Link from "next/link";
import { Package, Users, Settings } from "lucide-react";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();

  return (
    <div className="flex min-h-[calc(100vh-64px)]">
      <aside className="w-64 bg-white border-r p-4 hidden md:block">
        <h2 className="text-xl font-bold mb-6 px-2">Admin Panel</h2>
        <nav className="space-y-1">
            <Link href="/admin" className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded bg-gray-100 font-medium">
                <Package size={20} />
                Products
            </Link>
            {/* Future placeholders */}
            <div className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded opacity-50 cursor-not-allowed">
                <Users size={20} />
                Users
            </div>
             <div className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded opacity-50 cursor-not-allowed">
                <Settings size={20} />
                Settings
            </div>
        </nav>
      </aside>
      <main className="flex-1 p-4 md:p-8 bg-gray-50 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
