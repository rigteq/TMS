import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import PageHeader from "@/app/components/dashboard/PageHeader";
import DeleteProjectButton from "@/app/components/dashboard/DeleteProjectButton";
import Badge from "@/app/components/dashboard/Badge";
import { CheckSquare, Plus, Calendar, ArrowLeft, Edit, Users } from "lucide-react";

export default async function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    const { data: profile } = await supabase.from("profiles").select("*, roles(role_name)").eq("id", user.id).single();
    if (!profile) redirect("/login");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const role = (profile.roles as any)?.role_name as string;

    const { data: project } = await supabase
        .from("projects")
        .select("*")
        .eq("id", id)
        .eq("company_id", profile.company_id)
        .single();

    if (!project) notFound();

    const { data: tasks } = await supabase
        .from("tasks")
        .select("*, assigned_to_profile:profiles!tasks_assigned_to_fkey(name)")
        .eq("project_id", id)
        .order("created_at", { ascending: false });

    const allTasks = tasks ?? [];
    const completed = allTasks.filter(t => t.status === "completed").length;
    const pct = allTasks.length > 0 ? Math.round((completed / allTasks.length) * 100) : 0;
    const canManage = role === "superadmin" || role === "admin";

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center gap-3">
                <Link href="/dashboard/projects" className="p-2 rounded-xl hover:bg-surface text-muted hover:text-foreground transition-colors">
                    <ArrowLeft className="w-4 h-4" />
                </Link>
                <PageHeader
                    title={project.name}
                    subtitle={project.description ?? "No description"}
                    action={canManage ? (
                        <div className="flex gap-2">
                            <Link href={`/dashboard/projects/${id}/edit`}
                                className="inline-flex items-center gap-1.5 text-sm font-medium text-muted border border-border px-3 py-2 rounded-xl hover:bg-surface transition-colors">
                                <Edit className="w-3.5 h-3.5" /> Edit
                            </Link>
                            <Link href={`/dashboard/tasks/new?project=${id}`}
                                className="inline-flex items-center gap-1.5 text-sm font-semibold text-white bg-primary px-4 py-2 rounded-xl hover:bg-primary-hover transition-colors shadow-sm">
                                <Plus className="w-4 h-4" /> Add Task
                            </Link>
                            <DeleteProjectButton projectId={id} />
                        </div>
                    ) : undefined}
                />
            </div>

            {/* Project info cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-border p-4 text-center">
                    <p className="text-2xl font-bold text-foreground">{allTasks.length}</p>
                    <p className="text-xs text-muted mt-0.5">Total Tasks</p>
                </div>
                <div className="bg-white rounded-2xl border border-border p-4 text-center">
                    <p className="text-2xl font-bold text-emerald-600">{completed}</p>
                    <p className="text-xs text-muted mt-0.5">Completed</p>
                </div>
                <div className="bg-white rounded-2xl border border-border p-4 text-center">
                    <p className="text-2xl font-bold text-amber-600">{allTasks.filter(t => t.status === "in_progress").length}</p>
                    <p className="text-xs text-muted mt-0.5">In Progress</p>
                </div>
                <div className="bg-white rounded-2xl border border-border p-4 text-center">
                    <p className="text-2xl font-bold text-red-500">{allTasks.filter(t => t.status === "blocked").length}</p>
                    <p className="text-xs text-muted mt-0.5">Blocked</p>
                </div>
            </div>

            {/* Progress + meta */}
            <div className="bg-white rounded-2xl border border-border p-5">
                <div className="flex flex-wrap items-center gap-4 mb-4">
                    <Badge value={project.status} />
                    {project.start_date && (
                        <span className="flex items-center gap-1.5 text-xs text-muted">
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(project.start_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                            {project.end_date && ` → ${new Date(project.end_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`}
                        </span>
                    )}
                </div>
                <div className="flex justify-between text-xs text-muted mb-2">
                    <span>Progress</span>
                    <span className="font-semibold text-foreground">{pct}%</span>
                </div>
                <div className="h-2 bg-surface rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                </div>
            </div>

            {/* Tasks list */}
            <div className="bg-white rounded-2xl border border-border p-5">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
                        <CheckSquare className="w-4 h-4 text-primary" /> Tasks
                    </h2>
                    {canManage && (
                        <Link href={`/dashboard/tasks/new?project=${id}`}
                            className="text-xs font-semibold text-primary hover:text-primary-hover flex items-center gap-1">
                            <Plus className="w-3 h-3" /> Add Task
                        </Link>
                    )}
                </div>

                {allTasks.length === 0 ? (
                    <div className="text-center py-10">
                        <CheckSquare className="w-8 h-8 text-muted-light mx-auto mb-2" />
                        <p className="text-sm text-muted">No tasks yet</p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {allTasks.map((task) => (
                            <Link key={task.id} href={`/dashboard/tasks/${task.id}`}
                                className="flex items-center gap-3 p-3 rounded-xl hover:bg-surface transition-colors group">
                                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${task.priority === "high" ? "bg-red-400" : task.priority === "medium" ? "bg-amber-400" : "bg-gray-300"}`} />
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors truncate">{task.title}</p>
                                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                                    {(task.assigned_to_profile as any)?.name && (
                                        <p className="text-xs text-muted flex items-center gap-1 mt-0.5">
                                            <Users className="w-3 h-3" />
                                            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                                            {(task.assigned_to_profile as any).name}
                                        </p>
                                    )}
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                    <Badge value={task.priority} />
                                    <Badge value={task.status} />
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
