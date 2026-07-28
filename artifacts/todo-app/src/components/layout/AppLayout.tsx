import { Link, useLocation } from "wouter";
import { CheckSquare, BarChart2, LayoutList } from "lucide-react";
import { ReactNode } from "react";

export function AppLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row w-full max-w-[1400px] mx-auto bg-background/50">
      {/* Sidebar */}
      <aside className="w-full md:w-64 lg:w-72 border-r border-border/60 bg-sidebar/50 backdrop-blur flex flex-col pt-8 pb-6 px-6 md:min-h-screen sticky top-0 z-10">
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground shadow-sm shadow-primary/20">
            <CheckSquare size={18} strokeWidth={2.5} />
          </div>
          <span className="font-serif font-semibold text-2xl text-foreground tracking-tight">
            Focus.
          </span>
        </div>

        <nav className="flex flex-col gap-1.5 flex-1">
          <NavLink href="/" active={location === "/"} icon={<LayoutList size={18} />}>
            Tasks
          </NavLink>
          <NavLink href="/stats" active={location === "/stats"} icon={<BarChart2 size={18} />}>
            Insights
          </NavLink>
        </nav>

        <div className="mt-auto pt-8 border-t border-border/50 px-2">
          <p className="text-xs text-muted-foreground font-semibold uppercase tracking-widest">
            Stay grounded.
          </p>
          <p className="text-xs text-muted-foreground/70 mt-1.5">
            Focus on what matters today.
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative pb-20 md:pb-0 min-h-screen">
        {children}
      </main>
    </div>
  );
}

function NavLink({ href, active, icon, children }: { href: string, active: boolean, icon: ReactNode, children: ReactNode }) {
  return (
    <Link 
      href={href} 
      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${
        active 
          ? "bg-primary text-primary-foreground shadow-sm shadow-primary/10" 
          : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
      }`}
    >
      {icon}
      <span>{children}</span>
    </Link>
  );
}