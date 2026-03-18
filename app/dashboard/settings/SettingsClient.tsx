"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function SettingsClient({ initialProfile, initialCompany }: { initialProfile: any; initialCompany: any }) {
    const router = useRouter();
    const [name, setName] = useState(initialProfile.name ?? "");
    const [email, setEmail] = useState(initialProfile.email ?? "");
    const [password, setPassword] = useState("");
    const [status, setStatus] = useState(initialProfile.status ?? "active");
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    const handleSave = async () => {
        setSaving(true);
        setMessage("");
        try {
            const supabase = createClient();

            // Update profile name/status
            const { error: profErr } = await supabase.from("profiles").update({ name, status }).eq("id", initialProfile.id);
            if (profErr) throw profErr;

            // Update auth email/password if changed
            if (email !== initialProfile.email || password) {
                const updates: any = {};
                if (email !== initialProfile.email) updates.email = email;
                if (password) updates.password = password;
                const { error: authErr } = await supabase.auth.updateUser(updates);
                if (authErr) throw authErr;
            }

            setMessage("Profile updated successfully.");
            // Reflect immediately by navigating to settings route (soft) and updating UI
            router.refresh();
        } catch (err: any) {
            setMessage(err?.message ?? "Failed to update profile.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-4">
            {message && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-700">{message}</div>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs text-muted-light mb-1">Name</label>
                    <input value={name} onChange={e => setName(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-border" />
                </div>
                <div>
                    <label className="block text-xs text-muted-light mb-1">Email</label>
                    <input value={email} onChange={e => setEmail(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-border" />
                </div>
                <div>
                    <label className="block text-xs text-muted-light mb-1">New Password</label>
                    <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-border" />
                </div>
                <div>
                    <label className="block text-xs text-muted-light mb-1">Status</label>
                    <select value={status} onChange={e => setStatus(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-border">
                        <option value="active">active</option>
                        <option value="inactive">inactive</option>
                    </select>
                </div>
            </div>
            <div className="flex gap-3 pt-2">
                <button onClick={() => router.refresh()} className="px-4 py-2 rounded-xl border border-border text-sm">Cancel</button>
                <button onClick={handleSave} disabled={saving} className="px-4 py-2 rounded-xl bg-primary text-white text-sm disabled:opacity-50">{saving ? 'Saving...' : 'Save Changes'}</button>
            </div>
        </div>
    );
}
