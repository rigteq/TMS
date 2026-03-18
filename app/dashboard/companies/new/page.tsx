"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/app/components/dashboard/PageHeader";
import { Building2 } from "lucide-react";
import { createCompany } from "@/app/actions/company";

export default function NewCompanyPage() {
    const router = useRouter();
    const [form, setForm] = useState({ name: "", owner_email: "", description: "" });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!form.name.trim()) { setError("Company name is required."); return; }
        if (!form.owner_email.trim()) { setError("Owner email is required."); return; }
        setLoading(true); setError("");

        const result = await createCompany({
            name: form.name.trim(),
            owner_email: form.owner_email.trim(),
            description: form.description.trim() || null,
        });

        if (result?.error) { setError(result.error); setLoading(false); return; }
        router.push("/dashboard/companies");
    };

    const inputCls = "w-full px-4 py-2.5 text-sm border border-border rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary-light transition-all bg-white";

    return (
        <div className="max-w-xl animate-fade-in">
            <PageHeader title="New Company" subtitle="Register a new company in the system" />
            <div className="bg-white rounded-2xl border border-border p-6">
                <div className="flex items-center gap-3 mb-6 pb-5 border-b border-border">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                        <Building2 className="w-5 h-5 text-amber-600" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-foreground">Company Details</p>
                        <p className="text-xs text-muted">Fill in the company information</p>
                    </div>
                </div>

                {error && <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-600">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-foreground mb-1.5">Company Name <span className="text-red-500">*</span></label>
                        <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Acme Corp" className={inputCls} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-foreground mb-1.5">Owner Email <span className="text-red-500">*</span></label>
                        <input type="email" value={form.owner_email} onChange={e => setForm(p => ({ ...p, owner_email: e.target.value }))} placeholder="owner@company.com" className={inputCls} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-foreground mb-1.5">Description</label>
                        <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={3} placeholder="What does this company do?" className={`${inputCls} resize-none`} />
                    </div>
                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={() => router.back()} className="flex-1 px-4 py-2.5 text-sm font-medium text-muted border border-border rounded-xl hover:bg-surface transition-colors">Cancel</button>
                        <button type="submit" disabled={loading} className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-hover rounded-xl transition-colors disabled:opacity-50 shadow-sm">
                            {loading ? "Creating..." : "Create Company"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
