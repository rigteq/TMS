"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Trash2 } from "lucide-react";

export default function DeleteProjectButton({ projectId }: { projectId: string }) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const handleDelete = async () => {
        if (!confirm("Are you sure you want to delete this project and its tasks? This action cannot be undone.")) return;
        setLoading(true);
        const supabase = createClient();
        // delete tasks first (cascade safety) then project
        await supabase.from("tasks").delete().eq("project_id", projectId);
        await supabase.from("projects").delete().eq("id", projectId);
        router.push("/dashboard/projects");
        router.refresh();
    };

    return (
        <button onClick={handleDelete} disabled={loading}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-red-600 border border-red-200 bg-red-50 px-3 py-2 rounded-xl hover:bg-red-100 transition-colors disabled:opacity-50">
            <Trash2 className="w-3.5 h-3.5" />
            {loading ? "Deleting..." : "Delete"}
        </button>
    );
}
