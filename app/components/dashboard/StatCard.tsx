interface StatCardProps {
    label: string;
    value: string | number;
    icon: React.ReactNode;
    color?: "indigo" | "emerald" | "amber" | "rose" | "violet";
    sub?: string;
    href?: string;
}

const COLOR_MAP = {
    indigo: "bg-indigo-50 text-indigo-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    rose: "bg-rose-50 text-rose-600",
    violet: "bg-violet-50 text-violet-600",
};

export default function StatCard({ label, value, icon, color = "indigo", sub, href }: StatCardProps) {
    const content = (
        <div className="bg-white rounded-2xl border border-border p-5 flex items-start gap-4 hover:shadow-md hover:shadow-black/5 transition-shadow duration-200">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${COLOR_MAP[color]}`}>
                {icon}
            </div>
            <div className="min-w-0">
                <p className="text-2xl font-bold text-foreground">{value}</p>
                <p className="text-sm text-muted mt-0.5">{label}</p>
                {sub && <p className="text-xs text-muted-light mt-1">{sub}</p>}
            </div>
        </div>
    );

    if (href) {
        // Lazy load Link to avoid SSR issues in some contexts
        const Link = require("next/link").default;
        return (
            <Link href={href} className="block">
                {content}
            </Link>
        );
    }

    return content;
}
