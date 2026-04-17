import { AppLayout } from "@/components/layout/app-layout";
import { 
  useGetConversation, 
  useListMessages, 
  useSendMessage,
  useArchiveConversation,
  useDeleteConversation,
  getGetConversationQueryKey,
  getListMessagesQueryKey,
  getListConversationsQueryKey
} from "@workspace/api-client-react";
import { useParams, useLocation } from "wouter";
import { useState, useEffect, useRef } from "react";
import { format } from "date-fns";
import { 
  Lock, 
  Shield, 
  Send, 
  Paperclip, 
  Image as ImageIcon, 
  Mic, 
  MoreVertical,
  Flame,
  Check,
  CheckCheck,
  ChevronLeft,
  Archive,
  Trash2
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function ChatView() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const [content, setContent] = useState("");

  const { data: conversation, isLoading: isConvLoading } = useGetConversation(id!, {
    query: { enabled: !!id, queryKey: getGetConversationQueryKey(id!) }
  });

  const { data: messages, isLoading: isMessagesLoading } = useListMessages(id!, { limit: 50 }, {
    query: { 
      enabled: !!id, 
      queryKey: getListMessagesQueryKey(id!, { limit: 50 }),
      refetchInterval: 3000 // Poll every 3 seconds for new messages
    }
  });

  const sendMessage = useSendMessage();
  const archiveConversation = useArchiveConversation();
  const deleteConversation = useDeleteConversation();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!content.trim() || !id) return;

    sendMessage.mutate({ 
      conversationId: id, 
      data: { content: content.trim(), type: "text" } 
    }, {
      onSuccess: () => {
        setContent("");
        queryClient.invalidateQueries({ queryKey: getListMessagesQueryKey(id, { limit: 50 }) });
        queryClient.invalidateQueries({ queryKey: getListConversationsQueryKey() });
      }
    });
  };

  const handleArchive = () => {
    if (!id) return;
    archiveConversation.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListConversationsQueryKey() });
        toast({ title: "Conversation Archived" });
        setLocation("/");
      }
    });
  };

  const handleDelete = () => {
    if (!id) return;
    if (window.confirm("Permanently delete this conversation and all its messages?")) {
      deleteConversation.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListConversationsQueryKey() });
          toast({ title: "Conversation Deleted" });
          setLocation("/");
        }
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (isConvLoading) {
    return (
      <AppLayout>
        <div className="flex flex-col h-full bg-background">
          <header className="h-16 border-b border-border px-4 flex items-center">
            <Skeleton className="h-10 w-10 rounded-full mr-3" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-24" />
            </div>
          </header>
          <div className="flex-1 p-4 space-y-4">
            <Skeleton className="h-16 w-1/2 ml-auto rounded-lg" />
            <Skeleton className="h-16 w-1/2 rounded-lg" />
            <Skeleton className="h-16 w-1/3 ml-auto rounded-lg" />
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!conversation) {
    return (
      <AppLayout>
        <div className="flex flex-col h-full items-center justify-center text-center p-6">
          <Shield className="w-16 h-16 text-muted-foreground mb-4" />
          <h2 className="text-xl font-mono text-foreground mb-2">Conversation Not Found</h2>
          <p className="text-muted-foreground mb-6">The encrypted tunnel could not be established or has been destroyed.</p>
          <Button variant="outline" className="font-mono" onClick={() => setLocation("/")}>
            <ChevronLeft className="w-4 h-4 mr-2" /> RETURN TO VAULT
          </Button>
        </div>
      </AppLayout>
    );
  }

  const otherParticipant = conversation.participants?.[0];
  const chatName = conversation.name || otherParticipant?.displayName || "Unknown";

  const renderMessageStatus = (status: string) => {
    switch (status) {
      case 'sending': return <Lock className="w-3 h-3 text-muted-foreground opacity-50" />;
      case 'sent': return <Check className="w-3 h-3 text-muted-foreground" />;
      case 'delivered': return <CheckCheck className="w-3 h-3 text-muted-foreground" />;
      case 'read': return <CheckCheck className="w-3 h-3 text-primary glow-primary" />;
      default: return null;
    }
  };

  return (
    <AppLayout>
      <div className="flex flex-col h-full relative bg-[url('https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center before:absolute before:inset-0 before:bg-background/95 before:z-0">
        
        {/* Chat Header */}
        <header className="h-16 border-b border-border flex items-center justify-between px-4 bg-card/80 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center">
            <Button variant="ghost" size="icon" className="mr-2 md:hidden" onClick={() => setLocation("/")}>
              <ChevronLeft className="w-5 h-5" />
            </Button>
            
            <Avatar className="h-10 w-10 border border-border mr-3 bg-secondary">
              <AvatarImage src={otherParticipant?.avatar || ''} />
              <AvatarFallback className="font-mono text-muted-foreground bg-transparent">
                {chatName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            
            <div>
              <h2 className="font-bold text-foreground flex items-center text-base">
                {chatName}
                {conversation.burnMode && <Flame className="w-3.5 h-3.5 text-destructive ml-2 animate-pulse" />}
              </h2>
              <div className="flex items-center text-xs font-mono text-muted-foreground">
                <Lock className="w-3 h-3 mr-1 text-primary" />
                <span>E2E Encrypted</span>
                {otherParticipant?.isOnline && (
                  <>
                    <span className="mx-2">•</span>
                    <span className="text-primary glow-primary">Online</span>
                  </>
                )}
              </div>
            </div>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                <MoreVertical className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 bg-card border-border font-mono">
              <DropdownMenuItem className="text-foreground focus:bg-primary/20 focus:text-primary">
                View Identity (XID)
              </DropdownMenuItem>
              <DropdownMenuItem className="text-foreground focus:bg-primary/20 focus:text-primary" onClick={handleArchive}>
                <Archive className="w-4 h-4 mr-2" /> Archive Chat
              </DropdownMenuItem>
              <DropdownMenuItem className="text-destructive focus:bg-destructive/20 focus:text-destructive" onClick={handleDelete}>
                <Trash2 className="w-4 h-4 mr-2" /> Delete Chat
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        {/* Message Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 z-10 scroll-smooth">
          <div className="flex justify-center mb-8">
            <div className="bg-primary/10 border border-primary/30 text-primary text-xs font-mono px-4 py-2 rounded flex items-center shadow-[0_0_15px_rgba(0,212,212,0.1)]">
              <Lock className="w-3 h-3 mr-2" />
              Connection secure. Keys verified.
            </div>
          </div>

          {isMessagesLoading ? (
             <div className="space-y-4">
               <Skeleton className="h-12 w-2/3 ml-auto rounded-t-xl rounded-bl-xl rounded-br-sm" />
               <Skeleton className="h-16 w-1/2 rounded-t-xl rounded-br-xl rounded-bl-sm" />
             </div>
          ) : messages?.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-50">
              <Shield className="w-12 h-12 mb-4" />
              <p className="font-mono text-sm">No messages. Tunnel is open.</p>
            </div>
          ) : (
            messages?.map((msg, idx) => {
              const isFirstInGroup = idx === 0 || messages[idx - 1].senderId !== msg.senderId;
              
              return (
                <div 
                  key={msg.id} 
                  className={`flex flex-col max-w-[80%] ${msg.isMine ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                >
                  <div 
                    className={`
                      px-4 py-2 relative group
                      ${msg.isMine 
                        ? 'bg-primary text-primary-foreground rounded-t-xl rounded-bl-xl rounded-br-sm shadow-[0_4px_20px_-5px_rgba(0,212,212,0.3)]' 
                        : 'bg-card border border-border text-card-foreground rounded-t-xl rounded-br-xl rounded-bl-sm shadow-md'
                      }
                      ${isFirstInGroup ? 'mt-2' : 'mt-0.5'}
                    `}
                  >
                    {msg.type === 'text' && (
                      <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
                    )}
                    {msg.type === 'system' && (
                      <p className="text-xs font-mono italic opacity-80">{msg.content}</p>
                    )}
                  </div>
                  
                  <div className={`flex items-center mt-1 space-x-1 text-[10px] font-mono text-muted-foreground ${msg.isMine ? 'justify-end' : 'justify-start'}`}>
                    <span>{format(new Date(msg.createdAt), "HH:mm")}</span>
                    {msg.isMine && renderMessageStatus(msg.status)}
                    {msg.expiresAt && <Flame className="w-3 h-3 text-destructive ml-1" />}
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-background border-t border-border z-10 sticky bottom-0">
          <div className="max-w-4xl mx-auto flex items-end space-x-2">
            <div className="flex space-x-1">
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-full shrink-0 h-10 w-10">
                <Paperclip className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-full shrink-0 h-10 w-10">
                <ImageIcon className="w-5 h-5" />
              </Button>
            </div>
            
            <div className="flex-1 relative">
              <Input
                value={content}
                onChange={(e) => setContent(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Secure message..."
                className="w-full bg-card border-border focus-visible:ring-primary focus-visible:border-primary pr-10 min-h-[44px] rounded-2xl"
                autoComplete="off"
              />
              <Button 
                variant="ghost" 
                size="icon" 
                className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground hover:text-primary rounded-full"
              >
                <Mic className="w-4 h-4" />
              </Button>
            </div>

            <Button 
              onClick={handleSend}
              disabled={!content.trim() || sendMessage.isPending}
              className={`rounded-full h-11 w-11 shrink-0 p-0 ${content.trim() ? 'bg-primary text-primary-foreground hover:bg-primary/90 glow-primary' : 'bg-secondary text-muted-foreground'}`}
            >
              <Send className="w-4 h-4 ml-0.5" />
            </Button>
          </div>
        </div>

      </div>
    </AppLayout>
  );
}
