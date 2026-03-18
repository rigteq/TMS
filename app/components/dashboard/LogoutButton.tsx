"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { LogOut } from "lucide-react";

export default function LogoutButton({ compact = false }: { compact?: boolean }) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const handleLogout = async () => {
        const ok = confirm("Are you sure you want to sign out?");
        if (!ok) return;
        setLoading(true);
        const supabase = createClient();
        await supabase.auth.signOut();
        router.push("/login");
    };

    return (
        <button onClick={handleLogout} disabled={loading} title="Sign out" className={`p-1.5 rounded-lg ${compact ? "text-muted-light" : "w-full text-left"} hover:text-red-500 hover:bg-red-50 transition-colors`}>
            <div className={`flex items-center gap-2 ${compact ? "" : "w-full"}`}>
                <LogOut className="w-4 h-4" />
                {!compact && <span className="text-sm font-medium text-red-600">{loading ? "Signing out..." : "Sign out"}</span>}
            </div>
        </button>
    );
}
