import { AppLayout } from "@/components/layout/app-layout";
import { useListContacts, useCreateContact, useDeleteContact, useCreateConversation, getListContactsQueryKey, getListConversationsQueryKey } from "@workspace/api-client-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Search, UserPlus, UserMinus, Shield, Activity, Ghost, MessageSquare } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { useLocation } from "wouter";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";

const contactSchema = z.object({
  xid: z.string().regex(/^XEN-[A-Z0-9]{4}-[A-Z0-9]{4}$/, "Must be in format XEN-XXXX-XXXX"),
  displayName: z.string().min(1, "Display name is required"),
});

export default function Contacts() {
  const { data: contacts, isLoading } = useListContacts();
  const createContact = useCreateContact();
  const deleteContact = useDeleteContact();
  const createConversation = useCreateConversation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  const form = useForm<z.infer<typeof contactSchema>>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      xid: "",
      displayName: "",
    },
  });

  const onSubmit = (values: z.infer<typeof contactSchema>) => {
    createContact.mutate({ data: values }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListContactsQueryKey() });
        setIsAddDialogOpen(false);
        form.reset();
        toast({
          title: "Contact added",
          description: `Successfully added ${values.displayName} to your encrypted vault.`,
        });
      },
      onError: (error) => {
        toast({
          title: "Failed to add contact",
          description: "Please check the XID and try again.",
          variant: "destructive",
        });
      }
    });
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Remove ${name} from your contacts? This action cannot be undone.`)) {
      deleteContact.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListContactsQueryKey() });
          toast({
            title: "Contact removed",
            description: `${name} has been removed from your vault.`,
          });
        }
      });
    }
  };

  const handleMessage = (contactId: string) => {
    createConversation.mutate({ data: { type: "direct", participantIds: [contactId] } }, {
      onSuccess: (conv) => {
        queryClient.invalidateQueries({ queryKey: getListConversationsQueryKey() });
        setLocation(`/chat/${conv.id}`);
      }
    });
  };

  const filteredContacts = contacts?.filter(c => 
    c.displayName.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.xid.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="flex flex-col h-full">
        <header className="h-16 border-b border-border flex items-center justify-between px-6 bg-card/50 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center space-x-3">
            <Shield className="w-5 h-5 text-primary" />
            <h1 className="text-xl font-bold font-mono tracking-wider">SECURE CONTACTS</h1>
          </div>
          
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="default" className="font-mono bg-primary text-primary-foreground hover:bg-primary/90 glow-primary">
                <UserPlus className="w-4 h-4 mr-2" />
                ADD XID
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle className="font-mono text-primary flex items-center">
                  <UserPlus className="w-5 h-5 mr-2" />
                  ADD NEW CONTACT
                </DialogTitle>
                <DialogDescription className="text-muted-foreground">
                  Enter their unique Xenon ID to establish an encrypted connection.
                </DialogDescription>
              </DialogHeader>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                  <FormField
                    control={form.control}
                    name="xid"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-mono text-xs text-muted-foreground uppercase">Xenon ID</FormLabel>
                        <FormControl>
                          <Input placeholder="XEN-XXXX-XXXX" className="font-mono bg-background border-border text-foreground focus-visible:ring-primary uppercase" {...field} onChange={e => field.onChange(e.target.value.toUpperCase())} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="displayName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-mono text-xs text-muted-foreground uppercase">Alias / Display Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Codename" className="bg-background border-border text-foreground focus-visible:ring-primary" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex justify-end pt-4">
                    <Button type="submit" disabled={createContact.isPending} className="bg-primary text-primary-foreground hover:bg-primary/90 glow-primary font-mono">
                      {createContact.isPending ? "ESTABLISHING..." : "ESTABLISH CONNECTION"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </header>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search contacts or XIDs..." 
                className="pl-10 bg-card border-border focus-visible:ring-primary font-mono"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="space-y-4">
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <Card key={i} className="bg-card/50 border-border">
                    <CardContent className="p-4 flex items-center space-x-4">
                      <Skeleton className="w-12 h-12 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-1/4" />
                        <Skeleton className="h-3 w-1/3" />
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : filteredContacts?.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-border rounded-lg bg-card/20">
                  <Ghost className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <p className="text-muted-foreground font-mono text-sm">No contacts found matching your query.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredContacts?.map((contact) => (
                    <Card key={contact.id} className="bg-card/30 border-border hover:border-primary/30 transition-all duration-200 group">
                      <CardContent className="p-4 flex items-center">
                        <div className="relative w-12 h-12 rounded-full bg-secondary flex items-center justify-center mr-4 border border-border shrink-0">
                          {contact.avatar ? (
                            <img src={contact.avatar} alt={contact.displayName} className="w-full h-full rounded-full object-cover" />
                          ) : (
                            <span className="text-lg font-mono font-bold text-muted-foreground">{contact.displayName.charAt(0).toUpperCase()}</span>
                          )}
                          <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-background ${contact.isOnline ? 'bg-primary glow-primary' : 'bg-muted-foreground'}`} />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-foreground truncate">{contact.displayName}</h3>
                          <div className="flex items-center text-xs text-muted-foreground font-mono mt-1 space-x-2">
                            <span className="truncate">{contact.xid}</span>
                            <span>•</span>
                            <span className="flex items-center">
                              {contact.isOnline ? (
                                <span className="text-primary flex items-center"><Activity className="w-3 h-3 mr-1" /> Online</span>
                              ) : (
                                <span>{contact.lastSeen ? `Seen ${formatDistanceToNow(new Date(contact.lastSeen), { addSuffix: true })}` : 'Offline'}</span>
                              )}
                            </span>
                          </div>
                        </div>

                        <div className="flex space-x-1">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="opacity-0 group-hover:opacity-100 transition-opacity text-primary hover:text-primary hover:bg-primary/10"
                            onClick={() => handleMessage(contact.id)}
                          >
                            <MessageSquare className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive hover:bg-destructive/10"
                            onClick={() => handleDelete(contact.id, contact.displayName)}
                          >
                            <UserMinus className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
