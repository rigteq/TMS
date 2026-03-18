import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import PageHeader from "@/app/components/dashboard/PageHeader";
import Badge from "@/app/components/dashboard/Badge";
import { ArrowLeft, Mail, User, Calendar, CheckSquare, Edit } from "lucide-react";

export default async function MemberDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    const { data: profile } = await supabase.from("profiles").select("*, roles(role_name)").eq("id", user.id).single();
    if (!profile) redirect("/login");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const myRole = (profile.roles as any)?.role_name as string;
    const canManage = myRole === "superadmin" || myRole === "admin";

    const { data: member } = await supabase
        .from("profiles")
        .select("*, roles(role_name)")
        .eq("id", id)
        .eq("company_id", profile.company_id)
        .single();

    if (!member) notFound();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const memberRole = (member.roles as any)?.role_name as string;

    const { data: tasks } = await supabase
        .from("tasks")
        .select("id, title, status, priority, projects!inner(name, company_id)")
        .eq("assigned_to", id)
        .eq("projects.company_id", profile.company_id)
        .order("created_at", { ascending: false })
        .limit(10);

    return (
        <div className="space-y-6 animate-fade-in max-w-3xl">
            <div className="flex items-center gap-3">
                <Link href="/dashboard/members" className="p-2 rounded-xl hover:bg-surface text-muted transition-colors">
                    <ArrowLeft className="w-4 h-4" />
                </Link>
                <PageHeader
                    title={member.name}
                    action={canManage && member.id !== user.id && !(myRole === "admin" && memberRole === "superadmin") ? (
                        <Link href={`/dashboard/members/${id}/edit`}
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted border border-border px-3 py-2 rounded-xl hover:bg-surface transition-colors">
                            <Edit className="w-3.5 h-3.5" /> Edit
                        </Link>
                    ) : undefined}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Profile card */}
                <div className="lg:col-span-1 space-y-4">
                    <div className="bg-white rounded-2xl border border-border p-5">
                        <div className="flex flex-col items-center text-center mb-5 pb-5 border-b border-border">
                            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-3">
                                <User className="w-8 h-8 text-primary" />
                            </div>
                            <h2 className="text-base font-bold text-foreground">{member.name}</h2>
                            <div className="flex gap-2 mt-2">
                                <Badge value={memberRole} />
                                <Badge value={member.status ?? "active"} />
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center gap-2.5 text-sm text-muted">
                                <Mail className="w-3.5 h-3.5 text-muted-light flex-shrink-0" />
                                <span className="truncate">{member.email}</span>
                            </div>
                            <div className="flex items-center gap-2.5 text-sm text-muted">
                                <Calendar className="w-3.5 h-3.5 text-muted-light flex-shrink-0" />
                                <span>Joined {new Date(member.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" })}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tasks */}
                <div className="lg:col-span-2">
                    <div className="bg-white rounded-2xl border border-border p-5">
                        <h2 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-4">
                            <CheckSquare className="w-4 h-4 text-primary" />
                            Assigned Tasks ({tasks?.length ?? 0})
                        </h2>
                        {!tasks || tasks.length === 0 ? (
                            <div className="text-center py-10">
                                <CheckSquare className="w-8 h-8 text-muted-light mx-auto mb-2" />
                                <p className="text-sm text-muted">No tasks assigned</p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {tasks.map((task) => (
                                    <Link key={task.id} href={`/dashboard/tasks/${task.id}`}
                                        className="flex items-center gap-3 p-3 rounded-xl hover:bg-surface transition-colors group">
                                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${task.priority === "high" ? "bg-red-400" : task.priority === "medium" ? "bg-amber-400" : "bg-gray-300"}`} />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors truncate">{task.title}</p>
                                            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                                            <p className="text-xs text-muted-light">{(task.projects as any)?.name}</p>
                                        </div>
                                        <div className="flex gap-2 flex-shrink-0">
                                            <Badge value={task.priority} />
                                            <Badge value={task.status} />
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
