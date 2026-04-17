import { useListIdentities } from "@workspace/api-client-react";
import { useLocation, Link } from "wouter";
import { MessageSquare, Users, Fingerprint, Settings, Shield } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { data: identities, isLoading } = useListIdentities();

  const activeIdentity = identities?.find((id) => id.isActive) || identities?.[0];

  const navItems = [
    { href: "/", icon: MessageSquare, label: "Chats" },
    { href: "/contacts", icon: Users, label: "Contacts" },
    { href: "/identities", icon: Fingerprint, label: "Identities" },
    { href: "/settings", icon: Settings, label: "Settings" },
  ];

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden">
      {/* Sidebar */}
      <div className="w-64 border-r border-border bg-card flex flex-col shrink-0">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <Shield className="w-6 h-6 text-primary mr-3" />
          <span className="font-mono font-bold tracking-widest text-lg text-primary glitch-text">XENON</span>
        </div>

        <div className="flex-1 py-6 px-4 space-y-2">
          {navItems.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            const Icon = item.icon;
            
            return (
              <Link key={item.href} href={item.href}>
                <div className={`flex items-center px-4 py-3 rounded-md cursor-pointer transition-all duration-200 ${isActive ? 'bg-primary/10 text-primary border border-primary/30 glow-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}>
                  <Icon className="w-5 h-5 mr-3" />
                  <span className="font-medium">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="p-4 border-t border-border bg-muted/30">
          <div className="text-xs text-muted-foreground uppercase tracking-wider mb-2 font-mono">Active Identity</div>
          {isLoading ? (
            <Skeleton className="h-10 w-full bg-border" />
          ) : activeIdentity ? (
            <div className="flex items-center space-x-3">
              <div className={`w-2 h-2 rounded-full ${activeIdentity.ghostMode ? 'bg-accent glow-accent' : 'bg-primary glow-primary'}`} />
              <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-semibold truncate">{activeIdentity.displayName}</span>
                <span className="text-xs text-muted-foreground font-mono truncate">{activeIdentity.xid}</span>
              </div>
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">No active identity</div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 bg-background relative z-0">
        {children}
      </div>
    </div>
  );
}
