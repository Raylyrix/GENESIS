
"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Bot, Loader2, CornerDownLeft, Sparkles } from "lucide-react";
import { generateTaskFromCommand, GenerateTaskFromCommandOutput } from "@/ai/flows/generate-task-from-command";
import { useToast } from "@/hooks/use-toast";

export function CommandPalette({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [command, setCommand] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<GenerateTaskFromCommandOutput | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const handleCommandSubmit = useCallback(async () => {
    if (!command) return;
    setIsLoading(true);
    setResult(null);
    try {
      const res = await generateTaskFromCommand({ command });
      setResult(res);
    } catch (error) {
      console.error("AI Command failed:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to process command. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }, [command, toast]);

  const handleCommandChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCommand(e.target.value);
    if (result) {
      setResult(null);
    }
  };

  return (
    <>
      <div onClick={() => setOpen(true)}>{children}</div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[625px] p-0 gap-0">
          <DialogHeader className="p-4 border-b">
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="text-primary w-5 h-5" />
              AI Command Engine
            </DialogTitle>
          </DialogHeader>
          <div className="p-4">
            <div className="relative">
              <Input
                placeholder="e.g., 'Find the email for john@acme.com and send an intro'"
                value={command}
                onChange={handleCommandChange}
                onKeyDown={(e) => e.key === "Enter" && handleCommandSubmit()}
                className="pr-10"
              />
              <Button
                size="icon"
                variant="ghost"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                onClick={handleCommandSubmit}
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CornerDownLeft className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
          {isLoading && (
            <div className="p-4 border-t">
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Thinking...</span>
              </div>
            </div>
          )}
          {result && result.tasks && result.tasks.length > 0 && (
            <div className="p-4 border-t max-h-[300px] overflow-y-auto">
              <h3 className="font-semibold mb-2">Generated Tasks:</h3>
              <ul className="space-y-2">
                {result.tasks.map((task, index) => (
                  <li key={index} className="flex items-center justify-between bg-secondary p-3 rounded-md">
                    <span className="text-sm">{task}</span>
                    <Button size="sm" onClick={() => toast({ title: "Task executed (mock)", description: task })}>
                      Execute
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
