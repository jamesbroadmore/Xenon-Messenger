import { AppLayout } from "@/components/layout/app-layout";
import { useListConversations, useGetStats } from "@workspace/api-client-react";
import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";
import { Lock, Shield, MessageSquare, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export default function ChatList() {
  const { data: conversations, isLoading: isConversationsLoading } = useListConversations();
  const { data: stats, isLoading: isStatsLoading } = useGetStats();

  return (
    <AppLayout>
      <div className="flex flex-col h-full">
        <header className="h-16 border-b border-border flex items-center px-6 bg-card/50 backdrop-blur-md sticky top-0 z-10">
          <h1 className="text-xl font-bold font-mono tracking-wider">ENCRYPTED CHATS</h1>
          <div className="ml-auto flex items-center space-x-2">
            <Lock className="w-4 h-4 text-primary" />
            <span className="text-xs text-primary font-mono uppercase">Secure Connection</span>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Stats Bar */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { label: "Active Convs", value: stats?.totalConversations, isLoading: isStatsLoading },
              { label: "Total Messages", value: stats?.totalMessages, isLoading: isStatsLoading },
              { label: "Contacts", value: stats?.totalContacts, isLoading: isStatsLoading },
              { label: "Unread", value: stats?.unreadMessages, isLoading: isStatsLoading, highlight: true },
            ].map((stat, i) => (
              <Card key={i} className="bg-card border-border">
                <CardContent className="p-4 flex items-center justify-between">
                  <span className="text-sm text-muted-foreground font-mono">{stat.label}</span>
                  {stat.isLoading ? (
                    <Skeleton className="h-6 w-12" />
                  ) : (
                    <span className={`text-xl font-bold font-mono ${stat.highlight && (stat.value || 0) > 0 ? 'text-primary' : 'text-foreground'}`}>
                      {stat.value || 0}
                    </span>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="space-y-2">
            <h2 className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-4">Recent Activity</h2>
            
            {isConversationsLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center space-x-4 p-4 border border-border rounded-lg bg-card/30">
                  <Skeleton className="w-12 h-12 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-1/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              ))
            ) : !conversations || conversations.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-12 border border-dashed border-border rounded-lg bg-card/20 text-center">
                <Shield className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">No active conversations</h3>
                <p className="text-sm text-muted-foreground mb-6 max-w-md">Your secure vault is empty. Start a new encrypted conversation from your contacts.</p>
                <Link href="/contacts">
                  <span className="px-4 py-2 bg-primary text-primary-foreground rounded text-sm font-medium hover:bg-primary/90 transition-colors inline-block cursor-pointer">
                    View Contacts
                  </span>
                </Link>
              </div>
            ) : (
              conversations.map((conv) => {
                const otherParticipant = conv.participants[0];
                return (
                  <Link key={conv.id} href={`/chat/${conv.id}`}>
                    <div className="group flex items-center p-4 border border-border rounded-lg bg-card/30 hover:bg-card hover:border-primary/50 transition-all duration-200 cursor-pointer relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      
                      <div className="relative w-12 h-12 rounded-full bg-secondary flex items-center justify-center mr-4 border border-border">
                        {otherParticipant?.avatar ? (
                          <img src={otherParticipant.avatar} alt={otherParticipant.displayName} className="w-full h-full rounded-full object-cover" />
                        ) : (
                          <MessageSquare className="w-5 h-5 text-muted-foreground" />
                        )}
                        {otherParticipant?.isOnline && (
                          <div className="absolute bottom-0 right-0 w-3 h-3 bg-primary rounded-full border-2 border-background glow-primary" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0 relative z-10">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center space-x-2">
                            <h3 className="text-base font-semibold truncate group-hover:text-primary transition-colors">
                              {conv.name || otherParticipant?.displayName || "Unknown"}
                            </h3>
                            <Lock className="w-3 h-3 text-muted-foreground" />
                            {conv.burnMode && <AlertCircle className="w-3 h-3 text-destructive" />}
                          </div>
                          {conv.lastMessage && (
                            <span className="text-xs text-muted-foreground font-mono">
                              {formatDistanceToNow(new Date(conv.lastMessage.createdAt), { addSuffix: true })}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between">
                          <p className="text-sm text-muted-foreground truncate font-mono max-w-[80%]">
                            {conv.lastMessage ? (
                              <span className={conv.unreadCount > 0 ? "text-foreground font-medium" : ""}>
                                {conv.lastMessage.isMine ? "You: " : ""}
                                {conv.lastMessage.type === "text" ? conv.lastMessage.content : `[${conv.lastMessage.type.toUpperCase()}]`}
                              </span>
                            ) : (
                              "No messages yet"
                            )}
                          </p>
                          {conv.unreadCount > 0 && (
                            <Badge className="bg-primary text-primary-foreground font-mono">
                              {conv.unreadCount}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
