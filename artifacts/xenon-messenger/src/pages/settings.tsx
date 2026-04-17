import { AppLayout } from "@/components/layout/app-layout";
import { useTheme } from "@/lib/theme-provider";
import { Moon, Sun, Monitor, AlertTriangle, Key, Trash2, Flame, Server } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

export default function Settings() {
  const { theme, setTheme } = useTheme();

  return (
    <AppLayout>
      <div className="flex flex-col h-full overflow-hidden">
        <header className="h-16 border-b border-border flex items-center px-6 bg-card/50 backdrop-blur-md sticky top-0 z-10 shrink-0">
          <h1 className="text-xl font-bold font-mono tracking-wider">SYSTEM PREFERENCES</h1>
        </header>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-3xl mx-auto space-y-8 pb-12">
            
            {/* Appearance */}
            <section className="space-y-4">
              <h2 className="text-sm font-mono text-muted-foreground uppercase tracking-widest flex items-center">
                <Monitor className="w-4 h-4 mr-2" /> Interface
              </h2>
              <Card className="bg-card/50 border-border">
                <CardContent className="p-6 space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label className="text-base font-mono">Theme Mode</Label>
                      <p className="text-sm text-muted-foreground">Select the visual operating environment.</p>
                    </div>
                    <div className="flex items-center space-x-2 bg-background p-1 rounded-md border border-border">
                      <Button 
                        variant={theme === 'light' ? 'secondary' : 'ghost'} 
                        size="sm" 
                        onClick={() => setTheme('light')}
                        className="font-mono"
                      >
                        <Sun className="w-4 h-4 mr-2" /> Frost (Light)
                      </Button>
                      <Button 
                        variant={theme === 'dark' ? 'secondary' : 'ghost'} 
                        size="sm" 
                        onClick={() => setTheme('dark')}
                        className="font-mono"
                      >
                        <Moon className="w-4 h-4 mr-2" /> Obsidian (Dark)
                      </Button>
                      <Button 
                        variant={theme === 'system' ? 'secondary' : 'ghost'} 
                        size="sm" 
                        onClick={() => setTheme('system')}
                        className="font-mono"
                      >
                        <Monitor className="w-4 h-4 mr-2" /> System
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* Privacy Defaults */}
            <section className="space-y-4">
              <h2 className="text-sm font-mono text-muted-foreground uppercase tracking-widest flex items-center">
                <AlertTriangle className="w-4 h-4 mr-2" /> Security Defaults
              </h2>
              <Card className="bg-card/50 border-border">
                <CardContent className="p-0 divide-y divide-border">
                  <div className="p-6 flex items-center justify-between">
                    <div className="space-y-1 max-w-[70%]">
                      <Label className="text-base font-mono flex items-center">
                        <Flame className="w-4 h-4 text-destructive mr-2" />
                        Default Burn Mode
                      </Label>
                      <p className="text-sm text-muted-foreground">Automatically enable ephemeral messages for all new conversations.</p>
                    </div>
                    <Switch id="burn-default" />
                  </div>
                  
                  <div className="p-6 flex items-center justify-between">
                    <div className="space-y-1">
                      <Label className="text-base font-mono">Default Expiration Timer</Label>
                      <p className="text-sm text-muted-foreground">Time before messages self-destruct when Burn Mode is active.</p>
                    </div>
                    <Select defaultValue="3600">
                      <SelectTrigger className="w-[180px] font-mono bg-background border-border">
                        <SelectValue placeholder="Select duration" />
                      </SelectTrigger>
                      <SelectContent className="bg-card border-border">
                        <SelectItem value="30">30 seconds</SelectItem>
                        <SelectItem value="300">5 minutes</SelectItem>
                        <SelectItem value="3600">1 hour</SelectItem>
                        <SelectItem value="86400">24 hours</SelectItem>
                        <SelectItem value="604800">1 week</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="p-6 flex items-center justify-between">
                    <div className="space-y-1 max-w-[70%]">
                      <Label className="text-base font-mono flex items-center">
                        <Server className="w-4 h-4 text-primary mr-2" />
                        Vault Mode (Local Encryption)
                      </Label>
                      <p className="text-sm text-muted-foreground">Require biometrics or master passphrase to open the application after 5 minutes of inactivity.</p>
                    </div>
                    <Switch id="vault-mode" defaultChecked />
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* Cryptography */}
            <section className="space-y-4">
              <h2 className="text-sm font-mono text-muted-foreground uppercase tracking-widest flex items-center">
                <Key className="w-4 h-4 mr-2" /> Cryptographic Keys
              </h2>
              <Card className="bg-card/50 border-border">
                <CardContent className="p-6 space-y-6">
                  <div className="p-4 border border-border bg-background rounded-lg font-mono text-sm space-y-2">
                    <div className="flex justify-between text-muted-foreground">
                      <span>Algorithm:</span>
                      <span className="text-foreground">X3DH / Double Ratchet</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>Curve:</span>
                      <span className="text-foreground">Curve25519</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>Cipher:</span>
                      <span className="text-foreground">AES-256-GCM</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>Hash:</span>
                      <span className="text-foreground">SHA-256</span>
                    </div>
                  </div>

                  <div className="flex justify-end space-x-4">
                    <Button variant="outline" className="font-mono border-border">
                      EXPORT PUBLIC KEY
                    </Button>
                    <Button variant="default" className="font-mono bg-primary text-primary-foreground hover:bg-primary/90 glow-primary">
                      REGENERATE SESSION KEYS
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* Danger Zone */}
            <section className="space-y-4 pt-8">
              <h2 className="text-sm font-mono text-destructive uppercase tracking-widest flex items-center">
                <Trash2 className="w-4 h-4 mr-2" /> Danger Zone
              </h2>
              <Card className="border-destructive/30 bg-destructive/5">
                <CardContent className="p-6 space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1 max-w-[70%]">
                      <Label className="text-base font-mono text-destructive">Wipe All Local Data</Label>
                      <p className="text-sm text-muted-foreground">Immediately destroy all local keys, identities, and cached messages. This cannot be undone.</p>
                    </div>
                    <Button variant="destructive" className="font-mono glow-primary">
                      <Flame className="w-4 h-4 mr-2" /> EXECUTE WIPE
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </section>

          </div>
        </div>
      </div>
    </AppLayout>
  );
}
