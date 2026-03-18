"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AuthLayout from "@/app/components/auth/AuthLayout";
import AuthCard from "@/app/components/auth/AuthCard";
import InputField from "@/app/components/auth/InputField";
import PrimaryButton from "@/app/components/auth/PrimaryButton";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
    const router = useRouter();
    const [form, setForm] = useState({ email: "", password: "" });
    const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});
    const [loading, setLoading] = useState(false);

    const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm((prev) => ({ ...prev, [field]: e.target.value }));
        if (errors[field as keyof typeof errors]) {
            setErrors((prev) => ({ ...prev, [field]: undefined, general: undefined }));
        }
    };

    const validate = (): boolean => {
        const newErrors: typeof errors = {};
        if (!form.email.trim()) {
            newErrors.email = "Email address is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
            newErrors.email = "Enter a valid email address";
        }
        if (!form.password) {
            newErrors.password = "Password is required";
        } else if (form.password.length < 6) {
            newErrors.password = "Password must be at least 6 characters";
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

            const { data, error } = await supabase.auth.signInWithPassword({
                email: form.email.trim().toLowerCase(),
                password: form.password,
            });

            if (error) {
                setErrors({ general: error.message || "Invalid email or password." });
                setLoading(false);
                return;
            }

            if (!data.user) {
                setErrors({ general: "Login failed. Please try again." });
                setLoading(false);
                return;
            }

            // Fetch profile to determine role-based redirect
            const { data: profile } = await supabase
                .from("profiles")
                .select("role_id, roles(role_name)")
                .eq("id", data.user.id)
                .single();

            // Role-based redirect
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const roleName = (profile?.roles as any)?.role_name as string | undefined;

            if (roleName === "superadmin") {
                router.push("/dashboard/superadmin");
            } else {
                router.push("/dashboard");
            }
        } catch (err) {
            console.error("Login error:", err);
            setErrors({ general: "An unexpected error occurred. Please try again." });
            setLoading(false);
        }
    };

    return (
        <AuthLayout>
            <AuthCard
                title="Welcome back"
                subtitle="Sign in to your workspace to continue managing tasks and projects."
            >
                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* General error banner */}
                    {errors.general && (
                        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                            {errors.general}
                        </div>
                    )}

                    <InputField
                        id="email"
                        label="Email address"
                        type="email"
                        placeholder="you@company.com"
                        value={form.email}
                        onChange={handleChange("email")}
                        error={errors.email}
                        disabled={loading}
                        autoComplete="email"
                        required
                    />

                    <div>
                        <InputField
                            id="password"
                            label="Password"
                            type="password"
                            placeholder="Enter your password"
                            value={form.password}
                            onChange={handleChange("password")}
                            error={errors.password}
                            disabled={loading}
                            autoComplete="current-password"
                            required
                        />
                        <div className="mt-2 text-right">
                            <Link
                                href="/forgot-password"
                                className="text-xs font-medium text-primary hover:text-primary-hover transition-colors"
                            >
                                Forgot password?
                            </Link>
                        </div>
                    </div>

                    <PrimaryButton loading={loading} disabled={loading}>
                        Sign In
                    </PrimaryButton>
                </form>

                {/* Divider */}
                <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-border"></div>
                    </div>
                    <div className="relative flex justify-center">
                        <span className="bg-white px-3 text-xs text-muted-light">or</span>
                    </div>
                </div>

                {/* Register link */}
                <p className="text-center text-sm text-muted">
                    Don&apos;t have an account?{" "}
                    <Link
                        href="/register"
                        className="font-semibold text-primary hover:text-primary-hover transition-colors"
                    >
                        Create one
                    </Link>
                </p>
            </AuthCard>
        </AuthLayout>
    );
}
