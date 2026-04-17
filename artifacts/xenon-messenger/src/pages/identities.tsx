import { AppLayout } from "@/components/layout/app-layout";
import { 
  useListIdentities, 
  useCreateIdentity, 
  useDeleteIdentity, 
  useActivateIdentity,
  getListIdentitiesQueryKey 
} from "@workspace/api-client-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Fingerprint, Plus, Trash2, Power, Ghost, ShieldAlert } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";

const identitySchema = z.object({
  displayName: z.string().min(1, "Display name is required"),
  ghostMode: z.boolean().default(false),
});

export default function Identities() {
  const { data: identities, isLoading } = useListIdentities();
  const createIdentity = useCreateIdentity();
  const deleteIdentity = useDeleteIdentity();
  const activateIdentity = useActivateIdentity();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  const form = useForm<z.infer<typeof identitySchema>>({
    resolver: zodResolver(identitySchema),
    defaultValues: {
      displayName: "",
      ghostMode: false,
    },
  });

  const onSubmit = (values: z.infer<typeof identitySchema>) => {
    createIdentity.mutate({ data: values }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListIdentitiesQueryKey() });
        setIsAddDialogOpen(false);
        form.reset();
        toast({
          title: "Identity created",
          description: `New identity ${values.displayName} generated and registered.`,
        });
      }
    });
  };

  const handleDelete = (id: string, name: string, isActive: boolean) => {
    if (isActive) {
      toast({
        title: "Cannot delete active identity",
        description: "Activate a different identity first before deleting this one.",
        variant: "destructive",
      });
      return;
    }

    if (window.confirm(`Permanently burn identity ${name}? This action destroys all associated keys and data forever.`)) {
      deleteIdentity.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListIdentitiesQueryKey() });
          toast({
            title: "Identity burned",
            description: `${name} and its keys have been permanently destroyed.`,
          });
        }
      });
    }
  };

  const handleActivate = (id: string, name: string) => {
    activateIdentity.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListIdentitiesQueryKey() });
        toast({
          title: "Identity switched",
          description: `Now operating as ${name}.`,
        });
      }
    });
  };

  return (
    <AppLayout>
      <div className="flex flex-col h-full">
        <header className="h-16 border-b border-border flex items-center justify-between px-6 bg-card/50 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center space-x-3">
            <Fingerprint className="w-5 h-5 text-accent" />
            <h1 className="text-xl font-bold font-mono tracking-wider text-accent">IDENTITY MANAGER</h1>
          </div>
          
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="default" className="font-mono bg-accent text-accent-foreground hover:bg-accent/90 glow-accent">
                <Plus className="w-4 h-4 mr-2" />
                GENERATE IDENTITY
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle className="font-mono text-accent flex items-center">
                  <Fingerprint className="w-5 h-5 mr-2" />
                  GENERATE NEW IDENTITY
                </DialogTitle>
                <DialogDescription className="text-muted-foreground">
                  Create a new cryptographic identity alias for partitioned communications.
                </DialogDescription>
              </DialogHeader>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
                  <FormField
                    control={form.control}
                    name="displayName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-mono text-xs text-muted-foreground uppercase">Alias Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Ghost Protocol" className="bg-background border-border text-foreground focus-visible:ring-accent" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="ghostMode"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border border-border p-4 bg-background/50">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base text-accent font-mono flex items-center">
                            <Ghost className="w-4 h-4 mr-2" />
                            Ghost Mode
                          </FormLabel>
                          <div className="text-sm text-muted-foreground">
                            Hide presence and read receipts by default
                          </div>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <div className="flex justify-end pt-4 border-t border-border">
                    <Button type="submit" disabled={createIdentity.isPending} className="bg-accent text-accent-foreground hover:bg-accent/90 glow-accent font-mono w-full">
                      {createIdentity.isPending ? "GENERATING KEYS..." : "INITIALIZE IDENTITY"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </header>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-card/30 border border-border rounded-lg p-4 flex items-start space-x-4">
              <ShieldAlert className="w-6 h-6 text-muted-foreground shrink-0 mt-1" />
              <div>
                <h3 className="font-mono text-sm font-bold uppercase mb-1">Identity Partitioning Active</h3>
                <p className="text-sm text-muted-foreground">Each identity operates with isolated cryptographic keys. Contacts and conversations are strictly bound to the identity that created them. Switching identities completely swaps your available data view.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <Card key={i} className="bg-card/50 border-border">
                    <CardHeader className="pb-2">
                      <Skeleton className="h-6 w-1/3" />
                      <Skeleton className="h-4 w-1/4 mt-2" />
                    </CardHeader>
                    <CardContent>
                      <Skeleton className="h-10 w-full" />
                    </CardContent>
                  </Card>
                ))
              ) : identities?.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-border rounded-lg bg-card/20">
                  <Fingerprint className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <p className="text-muted-foreground font-mono text-sm">CRITICAL ERROR: No identities found. The vault is empty.</p>
                </div>
              ) : (
                identities?.map((identity) => (
                  <Card 
                    key={identity.id} 
                    className={`border ${identity.isActive ? 'border-accent bg-accent/5' : 'border-border bg-card/30'} transition-all duration-300`}
                  >
                    <CardHeader className="pb-4 border-b border-border/50">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center space-x-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center border ${identity.isActive ? 'border-accent bg-accent/20 glow-accent' : 'border-border bg-secondary'}`}>
                            {identity.ghostMode ? <Ghost className={`w-5 h-5 ${identity.isActive ? 'text-accent' : 'text-muted-foreground'}`} /> : <Fingerprint className={`w-5 h-5 ${identity.isActive ? 'text-accent' : 'text-muted-foreground'}`} />}
                          </div>
                          <div>
                            <CardTitle className="font-mono flex items-center text-lg">
                              {identity.displayName}
                              {identity.isActive && (
                                <span className="ml-3 text-xs bg-accent text-accent-foreground px-2 py-0.5 rounded font-mono uppercase tracking-wider glow-accent">
                                  Active
                                </span>
                              )}
                            </CardTitle>
                            <CardDescription className="font-mono text-xs mt-1">
                              Created {format(new Date(identity.createdAt), 'MMM d, yyyy')}
                            </CardDescription>
                          </div>
                        </div>
                        <div className="font-mono text-xl font-bold tracking-widest bg-background/80 px-4 py-2 rounded border border-border">
                          {identity.xid}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-4 flex justify-between items-center">
                      <div className="flex space-x-6 text-sm text-muted-foreground font-mono">
                        <div className="flex items-center">
                          <div className={`w-2 h-2 rounded-full mr-2 ${identity.ghostMode ? 'bg-accent' : 'bg-border'}`} />
                          Ghost Mode: {identity.ghostMode ? 'ON' : 'OFF'}
                        </div>
                        {/* More stats could go here if available */}
                      </div>
                      
                      <div className="flex space-x-3">
                        {!identity.isActive && (
                          <Button 
                            variant="outline" 
                            className="font-mono border-accent/50 hover:bg-accent/10 text-accent hover:text-accent"
                            onClick={() => handleActivate(identity.id, identity.displayName)}
                            disabled={activateIdentity.isPending}
                          >
                            <Power className="w-4 h-4 mr-2" />
                            ACTIVATE
                          </Button>
                        )}
                        <Button 
                          variant="ghost" 
                          className="font-mono text-destructive hover:bg-destructive/10 hover:text-destructive border border-transparent hover:border-destructive/30"
                          onClick={() => handleDelete(identity.id, identity.displayName, identity.isActive)}
                          disabled={deleteIdentity.isPending || identity.isActive}
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          BURN
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
