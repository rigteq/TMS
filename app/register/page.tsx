"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AuthLayout from "@/app/components/auth/AuthLayout";
import AuthCard from "@/app/components/auth/AuthCard";
import InputField from "@/app/components/auth/InputField";
import PrimaryButton from "@/app/components/auth/PrimaryButton";
import { createClient } from "@/lib/supabase/client";
import { ROLE_IDS } from "@/lib/types/database";

export default function RegisterPage() {
    const router = useRouter();
    const [form, setForm] = useState({
        fullName: "",
        email: "",
        password: "",
        company: "",
    });
    const [errors, setErrors] = useState<{
        fullName?: string;
        email?: string;
        password?: string;
        company?: string;
        general?: string;
    }>({});
    const [loading, setLoading] = useState(false);

    const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm((prev) => ({ ...prev, [field]: e.target.value }));
        if (errors[field as keyof typeof errors]) {
            setErrors((prev) => ({ ...prev, [field]: undefined, general: undefined }));
        }
    };

    const validate = (): boolean => {
        const newErrors: typeof errors = {};

        if (!form.fullName.trim()) {
            newErrors.fullName = "Full name is required";
        } else if (form.fullName.trim().length < 2) {
            newErrors.fullName = "Name must be at least 2 characters";
        }

        if (!form.email.trim()) {
            newErrors.email = "Work email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
            newErrors.email = "Enter a valid email address";
        }

        if (!form.password) {
            newErrors.password = "Password is required";
        } else if (form.password.length < 8) {
            newErrors.password = "Password must be at least 8 characters";
        }

        if (!form.company.trim()) {
            newErrors.company = "Company name is required";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        setLoading(true);
        setErrors({});

        try {
            const supabase = createClient();

            // ── 1. Sign up the user in Supabase Auth ──────────────
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email: form.email.trim().toLowerCase(),
                password: form.password,
                options: {
                    data: {
                        name: form.fullName.trim(),
                    },
                },
            });

            if (authError) {
                setErrors({ general: authError.message || "Registration failed. Please try again." });
                setLoading(false);
                return;
            }

            if (!authData.user) {
                setErrors({ general: "Registration failed. Please try again." });
                setLoading(false);
                return;
            }

            const userId = authData.user.id;
            const userEmail = form.email.trim().toLowerCase();

            // ── 2. Create the company (owner = this user) ─────────
            const { data: company, error: companyError } = await supabase
                .from("companies")
                .insert({
                    name: form.company.trim(),
                    owner_email: userEmail,
                    status: "active",
                })
                .select("id")
                .single();

            if (companyError) {
                setErrors({
                    general:
                        companyError.message?.includes("unique")
                            ? "A company with this email already exists. Try signing in instead."
                            : "Failed to create your workspace. Please try again.",
                });
                setLoading(false);
                return;
            }

            // ── 3. Create the profile (role = admin for workspace creator) ──
            const { error: profileError } = await supabase.from("profiles").insert({
                id: userId,
                company_id: company.id,
                name: form.fullName.trim(),
                email: userEmail,
                role_id: ROLE_IDS.admin, // Workspace creator gets admin role
                status: "active",
            });

            if (profileError) {
                setErrors({ general: "Account created but profile setup failed. Please contact support." });
                setLoading(false);
                return;
            }

            // ── 4. Redirect to dashboard ──────────────────────────
            router.push("/dashboard/admin");
        } catch (err) {
            console.error("Registration error:", err);
            setErrors({ general: "An unexpected error occurred. Please try again." });
            setLoading(false);
        }
    };

    return (
        <AuthLayout>
            <AuthCard
                title="Create your workspace"
                subtitle="Start managing your team's tasks in a clean and simple dashboard."
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* General error banner */}
                    {errors.general && (
                        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                            {errors.general}
                        </div>
                    )}

                    <InputField
                        id="fullName"
                        label="Full Name"
                        type="text"
                        placeholder="John Davis"
                        value={form.fullName}
                        onChange={handleChange("fullName")}
                        error={errors.fullName}
                        disabled={loading}
                        autoComplete="name"
                        required
                    />

                    <InputField
                        id="email"
                        label="Work Email"
                        type="email"
                        placeholder="you@company.com"
                        value={form.email}
                        onChange={handleChange("email")}
                        error={errors.email}
                        disabled={loading}
                        autoComplete="email"
                        required
                    />

                    <InputField
                        id="password"
                        label="Password"
                        type="password"
                        placeholder="Min. 8 characters"
                        value={form.password}
                        onChange={handleChange("password")}
                        error={errors.password}
                        disabled={loading}
                        autoComplete="new-password"
                        required
                    />

                    <InputField
                        id="company"
                        label="Company Name"
                        type="text"
                        placeholder="Your company or team name"
                        value={form.company}
                        onChange={handleChange("company")}
                        error={errors.company}
                        disabled={loading}
                        autoComplete="organization"
                        required
                    />

                    <div className="pt-1">
                        <PrimaryButton loading={loading} disabled={loading}>
                            Create Account
                        </PrimaryButton>
                    </div>
                </form>

                {/* Terms */}
                <p className="text-center text-[11px] text-muted-light leading-relaxed mt-4">
                    By creating an account, you agree to the{" "}
                    <Link href="#" className="text-primary hover:underline">
                        Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link href="#" className="text-primary hover:underline">
                        Privacy Policy
                    </Link>
                    .
                </p>

                {/* Divider */}
                <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-border"></div>
                    </div>
                    <div className="relative flex justify-center">
                        <span className="bg-white px-3 text-xs text-muted-light">or</span>
                    </div>
                </div>

                {/* Login link */}
                <p className="text-center text-sm text-muted">
                    Already have an account?{" "}
                    <Link
                        href="/login"
                        className="font-semibold text-primary hover:text-primary-hover transition-colors"
                    >
                        Sign in
                    </Link>
                </p>
            </AuthCard>
        </AuthLayout>
    );
}
