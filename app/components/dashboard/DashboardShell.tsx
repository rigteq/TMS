"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard, FolderKanban, CheckSquare, Users, Building2,
    UserCog, LogOut, Menu, X, ChevronRight, Briefcase, ClipboardList,
    Shield, Settings, PanelLeft, CalendarDays
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Dropdown from "./Dropdown";
import LogoutButton from "./LogoutButton";

interface NavItem {
    label: string;
    href: string;
    icon: React.ReactNode;
    /** Tailwind bg + text colour for the icon box (inactive state) */
    iconBg: string;
    iconColor: string;
}

function getNavItems(role: string): NavItem[] {
    const dashboard: NavItem = {
        label: "Dashboard",
        href: "/dashboard",
        icon: <LayoutDashboard className="w-3.5 h-3.5" />,
        iconBg: "bg-violet-100",
        iconColor: "text-violet-600",
    };
    const calendar: NavItem = {
        label: "Calendar",
        href: "/dashboard/calendar",
        icon: <CalendarDays className="w-3.5 h-3.5" />,
        iconBg: "bg-blue-100",
        iconColor: "text-blue-600",
    };

    if (role === "superadmin") {
        return [
            dashboard,
            { label: "Companies", href: "/dashboard/companies", icon: <Building2 className="w-3.5 h-3.5" />, iconBg: "bg-amber-100", iconColor: "text-amber-600" },
            { label: "All Members", href: "/dashboard/members", icon: <Users className="w-3.5 h-3.5" />, iconBg: "bg-purple-100", iconColor: "text-purple-600" },
            { label: "All Projects", href: "/dashboard/projects", icon: <FolderKanban className="w-3.5 h-3.5" />, iconBg: "bg-yellow-100", iconColor: "text-yellow-600" },
            { label: "All Tasks", href: "/dashboard/tasks", icon: <CheckSquare className="w-3.5 h-3.5" />, iconBg: "bg-green-100", iconColor: "text-green-600" },
            calendar,
        ];
    }

    if (role === "admin") {
        return [
            dashboard,
            { label: "Projects", href: "/dashboard/projects", icon: <FolderKanban className="w-3.5 h-3.5" />, iconBg: "bg-yellow-100", iconColor: "text-yellow-600" },
            { label: "All Tasks", href: "/dashboard/tasks", icon: <ClipboardList className="w-3.5 h-3.5" />, iconBg: "bg-green-100", iconColor: "text-green-600" },
            { label: "My Tasks", href: "/dashboard/my-tasks", icon: <CheckSquare className="w-3.5 h-3.5" />, iconBg: "bg-teal-100", iconColor: "text-teal-600" },
            { label: "Members", href: "/dashboard/members", icon: <Users className="w-3.5 h-3.5" />, iconBg: "bg-purple-100", iconColor: "text-purple-600" },
            calendar,
        ];
    }

    // member
    return [
        dashboard,
        { label: "Projects", href: "/dashboard/projects", icon: <FolderKanban className="w-3.5 h-3.5" />, iconBg: "bg-yellow-100", iconColor: "text-yellow-600" },
        { label: "All Tasks", href: "/dashboard/tasks", icon: <ClipboardList className="w-3.5 h-3.5" />, iconBg: "bg-green-100", iconColor: "text-green-600" },
        { label: "My Tasks", href: "/dashboard/my-tasks", icon: <CheckSquare className="w-3.5 h-3.5" />, iconBg: "bg-teal-100", iconColor: "text-teal-600" },
        calendar,
    ];
}

const ROLE_BADGE: Record<string, { label: string; color: string }> = {
    superadmin: { label: "Super Admin", color: "bg-violet-100 text-violet-700" },
    admin: { label: "Admin", color: "bg-blue-100 text-blue-700" },
    member: { label: "Member", color: "bg-emerald-100 text-emerald-700" },
};

interface DashboardShellProps {
    children: React.ReactNode;
    userName: string;
    userEmail: string;
    roleName: string;
    companyName: string;
}

export default function DashboardShell({
    children,
    userName,
    userEmail,
    roleName,
    companyName,
}: DashboardShellProps) {
    const pathname = usePathname();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const navItems = getNavItems(roleName);
    const badge = ROLE_BADGE[roleName] ?? { label: roleName, color: "bg-gray-100 text-gray-700" };

    const isActive = (href: string) => {
        if (href === "/dashboard") return pathname === "/dashboard";
        return pathname.startsWith(href);
    };

    /** Renders the coloured icon box for a nav item */
    const NavIcon = ({ item, active }: { item: NavItem; active: boolean }) => (
        <span className={`w-7 h-7 flex-shrink-0 flex items-center justify-center rounded-lg transition-all duration-150 ${active
                ? "bg-white/20 text-white"
                : `${item.iconBg} ${item.iconColor} group-hover:scale-105`
            }`}>
            {item.icon}
        </span>
    );

    const SidebarContent = ({ collapsed = false }: { collapsed?: boolean }) => (
        <div className="flex flex-col h-full">
            {/* Logo + Toggle */}
            <div className="px-3 py-5 border-b border-border flex items-center gap-2">
                <Link href="/dashboard" className={`flex items-center gap-2.5 group flex-1 ${collapsed ? "justify-center" : ""}`}>
                    <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-sm transition-transform duration-200 group-hover:scale-105 flex-shrink-0">
                        <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
                            <path d="M3 9L7.5 13.5L15 4.5" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </div>
                    {!collapsed && <span className="text-base font-semibold text-foreground tracking-tight">TaskFlow</span>}
                </Link>
                <button
                    onClick={() => setSidebarCollapsed(c => !c)}
                    title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                    className="p-1.5 rounded-lg text-muted-light hover:bg-surface hover:text-foreground transition-colors flex-shrink-0 hidden lg:flex"
                >
                    <PanelLeft className={`w-4 h-4 transition-transform duration-200 ${collapsed ? "rotate-180" : ""}`} />
                </button>
            </div>

            {/* Company badge */}
            {!collapsed && (
                <div className="px-4 py-2.5 border-b border-border">
                    <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-surface">
                        <Briefcase className="w-3.5 h-3.5 text-muted-light flex-shrink-0" />
                        <span className="text-xs text-muted font-medium truncate">{companyName}</span>
                    </div>
                </div>
            )}

            {/* Nav */}
            <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
                {navItems.map((item) => {
                    const active = isActive(item.href);
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setSidebarOpen(false)}
                            title={collapsed ? item.label : undefined}
                            className={`flex items-center gap-3 px-2 py-2 rounded-xl text-sm font-medium transition-all duration-150 group ${collapsed ? "justify-center" : ""
                                } ${active
                                    ? "bg-primary text-white shadow-sm shadow-primary/25"
                                    : "text-muted hover:bg-surface hover:text-foreground"
                                }`}
                        >
                            <NavIcon item={item} active={active} />
                            {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                            {!collapsed && active && (
                                <ChevronRight className="w-3.5 h-3.5 opacity-70 flex-shrink-0" />
                            )}
                        </Link>
                    );
                })}

                {/* Superadmin — Insights */}
                {roleName === "superadmin" && (
                    <>
                        {!collapsed && (
                            <div className="pt-4 pb-1 px-2">
                                <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-light">Admin</p>
                            </div>
                        )}
                        {collapsed && <div className="py-1"><div className="h-px bg-border" /></div>}
                        <Link
                            href="/dashboard/superadmin"
                            onClick={() => setSidebarOpen(false)}
                            title={collapsed ? "Insights" : undefined}
                            className={`flex items-center gap-3 px-2 py-2 rounded-xl text-sm font-medium transition-all duration-150 group ${collapsed ? "justify-center" : ""
                                } ${isActive("/dashboard/superadmin")
                                    ? "bg-primary text-white shadow-sm shadow-primary/25"
                                    : "text-muted hover:bg-surface hover:text-foreground"
                                }`}
                        >
                            <span className={`w-7 h-7 flex-shrink-0 flex items-center justify-center rounded-lg transition-all duration-150 ${isActive("/dashboard/superadmin")
                                    ? "bg-white/20 text-white"
                                    : "bg-rose-100 text-rose-600 group-hover:scale-105"
                                }`}>
                                <Shield className="w-3.5 h-3.5" />
                            </span>
                            {!collapsed && <span className="flex-1">Insights</span>}
                            {!collapsed && isActive("/dashboard/superadmin") && (
                                <ChevronRight className="w-3.5 h-3.5 opacity-70 flex-shrink-0" />
                            )}
                        </Link>
                    </>
                )}

                {/* Admin/Superadmin — Settings */}
                {(roleName === "superadmin" || roleName === "admin") && (
                    <>
                        {!collapsed && (
                            <div className="pt-4 pb-1 px-2">
                                <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-light">Manage</p>
                            </div>
                        )}
                        <Link
                            href="/dashboard/settings"
                            onClick={() => setSidebarOpen(false)}
                            title={collapsed ? "Settings" : undefined}
                            className={`flex items-center gap-3 px-2 py-2 rounded-xl text-sm font-medium transition-all duration-150 group ${collapsed ? "justify-center" : ""
                                } ${isActive("/dashboard/settings")
                                    ? "bg-primary text-white shadow-sm shadow-primary/25"
                                    : "text-muted hover:bg-surface hover:text-foreground"
                                }`}
                        >
                            <span className={`w-7 h-7 flex-shrink-0 flex items-center justify-center rounded-lg transition-all duration-150 ${isActive("/dashboard/settings")
                                    ? "bg-white/20 text-white"
                                    : "bg-slate-100 text-slate-600 group-hover:scale-105"
                                }`}>
                                <Settings className="w-3.5 h-3.5" />
                            </span>
                            {!collapsed && <span className="flex-1">Settings</span>}
                            {!collapsed && isActive("/dashboard/settings") && (
                                <ChevronRight className="w-3.5 h-3.5 opacity-70 flex-shrink-0" />
                            )}
                        </Link>
                    </>
                )}
            </nav>

            {/* User footer */}
            <div className="px-3 py-3 border-t border-border">
                {collapsed ? (
                    <div className="flex flex-col items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <UserCog className="w-4 h-4 text-primary" />
                        </div>
                            <div className="mt-1">
                                <LogoutButton />
                            </div>
                    </div>
                ) : (
                    <>
                        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-surface">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center flex-shrink-0 border border-primary/10">
                                <UserCog className="w-4 h-4 text-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold text-foreground truncate">{userName}</p>
                                <span className={`inline-block text-[10px] font-medium px-1.5 py-0.5 rounded-full mt-0.5 ${badge.color}`}>
                                    {badge.label}
                                </span>
                            </div>
                                    <div>
                                        <LogoutButton compact />
                                    </div>
                        </div>
                        <p className="text-[10px] text-muted-light text-center mt-2 truncate px-2">{userEmail}</p>
                    </>
                )}
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-surface flex">
            {/* Desktop Sidebar */}
            <aside className={`hidden lg:flex flex-col bg-white border-r border-border fixed inset-y-0 left-0 z-30 transition-all duration-300 ${sidebarCollapsed ? "w-16" : "w-60"}`}>
                <SidebarContent collapsed={sidebarCollapsed} />
            </aside>

            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Mobile Sidebar Drawer */}
            <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-border transform transition-transform duration-300 ease-in-out lg:hidden ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
                <div className="absolute top-3 right-3">
                    <button onClick={() => setSidebarOpen(false)} className="p-1.5 rounded-lg text-muted-light hover:bg-surface transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                </div>
                <SidebarContent collapsed={false} />
            </aside>

            {/* Main content */}
            <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${sidebarCollapsed ? "lg:ml-16" : "lg:ml-60"}`}>
                {/* Topbar */}
                <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-border px-4 sm:px-6 py-3 flex items-center gap-4">
                    <button
                        onClick={() => setSidebarOpen(true)}
                        className="lg:hidden p-2 rounded-xl text-muted hover:bg-surface transition-colors"
                    >
                        <Menu className="w-5 h-5" />
                    </button>
                    <div className="flex-1" />
                    <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
                            <UserCog className="w-3.5 h-3.5 text-primary" />
                        </div>
                        <span className="text-sm font-medium text-foreground hidden sm:block">{userName}</span>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${badge.color}`}>
                            {badge.label}
                        </span>
                    </div>
                </header>

                {/* Page content */}
                <main className="flex-1 p-4 sm:p-6">
                    {children}
                </main>
            </div>
        </div>
    );
}
