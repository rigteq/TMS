import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import StatCard from "@/app/components/dashboard/StatCard";
import PageHeader from "@/app/components/dashboard/PageHeader";
import Badge from "@/app/components/dashboard/Badge";
import { FolderKanban, CheckSquare, Users, Plus, ArrowRight, Clock, AlertCircle } from "lucide-react";

export default async function DashboardPage() {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    const { data: profile } = await supabase
        .from("profiles")
        .select("*, roles(role_name)")
        .eq("id", user.id)
        .single();

    if (!profile) redirect("/login");

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const role = (profile.roles as any)?.role_name as string;

    // Fetch stats
    const [projectsRes, tasksRes, membersRes, myTasksRes] = await Promise.all([
        supabase.from("projects").select("id, name, status", { count: "exact" }).eq("company_id", profile.company_id),
        supabase.from("tasks").select("id, title, status, priority, projects!inner(company_id)").eq("projects.company_id", profile.company_id),
        supabase.from("profiles").select("id, name, roles(role_name)", { count: "exact" }).eq("company_id", profile.company_id),
        supabase.from("tasks").select("id, title, status, priority, projects!inner(company_id)").eq("assigned_to", user.id).eq("projects.company_id", profile.company_id).limit(5),
    ]);

    const projects = projectsRes.data ?? [];
    const tasks = tasksRes.data ?? [];
    const members = membersRes.data ?? [];
    const myTasks = myTasksRes.data ?? [];

    const completedTasks = tasks.filter(t => t.status === "completed").length;
    const inProgressTasks = tasks.filter(t => t.status === "in_progress").length;
    const activeProjects = projects.filter(p => p.status === "active").length;

    const hour = new Date().getHours();
    const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Welcome */}
            <div className="bg-gradient-to-br from-primary to-violet-600 rounded-2xl p-6 text-white">
                <p className="text-sm text-white/70 font-medium">{greeting} 👋</p>
                <h1 className="text-2xl font-bold mt-1">{profile.name}</h1>
                <p className="text-sm text-white/70 mt-1">
                    Here&apos;s what&apos;s happening in your workspace today.
                </p>
                <div className="flex gap-3 mt-4">
                    <Link
                        href="/dashboard/projects/new"
                        className="inline-flex items-center gap-1.5 bg-white/20 hover:bg-white/30 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
                    >
                        <Plus className="w-3.5 h-3.5" /> New Project
                    </Link>
                    <Link
                        href="/dashboard/tasks/new"
                        className="inline-flex items-center gap-1.5 bg-white/20 hover:bg-white/30 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
                    >
                        <Plus className="w-3.5 h-3.5" /> New Task
                    </Link>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard href="/dashboard/projects" label="Total Projects" value={projects.length} icon={<FolderKanban className="w-5 h-5" />} color="indigo" sub={`${activeProjects} active`} />
                <StatCard href="/dashboard/tasks" label="Total Tasks" value={tasks.length} icon={<CheckSquare className="w-5 h-5" />} color="violet" sub={`${completedTasks} completed`} />
                <StatCard href="/dashboard/tasks?filter=in_progress" label="In Progress" value={inProgressTasks} icon={<Clock className="w-5 h-5" />} color="amber" />
                {(role === "superadmin" || role === "admin") ? (
                    <StatCard href="/dashboard/members" label="Team Members" value={members.length} icon={<Users className="w-5 h-5" />} color="emerald" />
                ) : (
                    <StatCard href="/dashboard/my-tasks" label="My Tasks" value={myTasks.length} icon={<AlertCircle className="w-5 h-5" />} color="rose" />
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Projects */}
                <div className="bg-white rounded-2xl border border-border p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-sm font-semibold text-foreground">Recent Projects</h2>
                        <Link href="/dashboard/projects" className="text-xs text-primary hover:text-primary-hover flex items-center gap-1 font-medium">
                            View all <ArrowRight className="w-3 h-3" />
                        </Link>
                    </div>
                    {projects.length === 0 ? (
                        <div className="text-center py-8">
                            <FolderKanban className="w-8 h-8 text-muted-light mx-auto mb-2" />
                            <p className="text-sm text-muted">No projects yet</p>
                            <Link href="/dashboard/projects/new" className="text-xs text-primary font-medium mt-1 inline-block">Create one →</Link>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {projects.slice(0, 5).map((p) => (
                                <Link key={p.id} href={`/dashboard/projects/${p.id}`}
                                    className="flex items-center justify-between p-3 rounded-xl hover:bg-surface transition-colors group">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                                            <FolderKanban className="w-3.5 h-3.5 text-primary" />
                                        </div>
                                        <span className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">{p.name}</span>
                                    </div>
                                    <Badge value={p.status} />
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

                {/* My Tasks */}
                <div className="bg-white rounded-2xl border border-border p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-sm font-semibold text-foreground">My Tasks</h2>
                        <Link href="/dashboard/my-tasks" className="text-xs text-primary hover:text-primary-hover flex items-center gap-1 font-medium">
                            View all <ArrowRight className="w-3 h-3" />
                        </Link>
                    </div>
                    {myTasks.length === 0 ? (
                        <div className="text-center py-8">
                            <CheckSquare className="w-8 h-8 text-muted-light mx-auto mb-2" />
                            <p className="text-sm text-muted">No tasks assigned to you</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {myTasks.map((t) => (
                                <Link key={t.id} href={`/dashboard/tasks/${t.id}`}
                                    className="flex items-center justify-between p-3 rounded-xl hover:bg-surface transition-colors group">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${t.priority === "high" ? "bg-red-400" : t.priority === "medium" ? "bg-amber-400" : "bg-gray-300"}`} />
                                        <span className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">{t.title}</span>
                                    </div>
                                    <Badge value={t.status} />
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Admin quick actions */}
            {(role === "superadmin" || role === "admin") && (
                <div className="bg-white rounded-2xl border border-border p-5">
                    <h2 className="text-sm font-semibold text-foreground mb-4">Quick Actions</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {[
                            { label: "New Project", href: "/dashboard/projects/new", icon: <FolderKanban className="w-4 h-4" />, color: "bg-indigo-50 text-indigo-600" },
                            { label: "New Task", href: "/dashboard/tasks/new", icon: <CheckSquare className="w-4 h-4" />, color: "bg-violet-50 text-violet-600" },
                            { label: "Add Member", href: "/dashboard/members/new", icon: <Users className="w-4 h-4" />, color: "bg-emerald-50 text-emerald-600" },
                            ...(role === "superadmin" ? [{ label: "Add Company", href: "/dashboard/companies/new", icon: <FolderKanban className="w-4 h-4" />, color: "bg-amber-50 text-amber-600" }] : []),
                        ].map((action) => (
                            <Link key={action.href} href={action.href}
                                className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border hover:border-primary/30 hover:bg-primary/5 transition-all group">
                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${action.color}`}>
                                    {action.icon}
                                </div>
                                <span className="text-xs font-medium text-muted group-hover:text-primary transition-colors text-center">{action.label}</span>
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
