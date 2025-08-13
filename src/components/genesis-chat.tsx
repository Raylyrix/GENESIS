
"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, CornerDownLeft, User, Bot, MoveHorizontal, PanelLeft, PanelRight } from "lucide-react";
import { generateTaskFromCommand } from "@/ai/flows/generate-task-from-command";
import { analyzeSpreadsheet } from "@/ai/flows/analyze-spreadsheet";
import { useToast } from "@/hooks/use-toast";
import { useApp } from "@/context/app-context";
import { useSidebar } from "@/components/ui/sidebar";
import { ScrollArea } from "./ui/scroll-area";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "./ui/avatar";

type Message = {
    role: 'user' | 'bot';
    text: string;
}

export function GenesisChat() {
  const [command, setCommand] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const { toast } = useToast();
  const { aiCommand, setAiCommand, sheetData } = useApp();
  const { open, side, setSide } = useSidebar();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const hasAnalyzed = useRef(false);

  useEffect(() => {
    // When the sidebar opens, and we haven't analyzed the sheet yet, run the analysis.
    if (open && !hasAnalyzed.current && sheetData) {
      setIsLoading(true);
      hasAnalyzed.current = true; // Mark as analyzed to prevent re-running
      
      analyzeSpreadsheet({ sheetData: JSON.stringify(sheetData) })
        .then(res => {
          const overview = `**Overview:**\n${res.overview}\n\n**Here are a few things I can do for you:**\n- ${res.suggestedActions.join('\n- ')}`;
          setMessages([{ role: 'bot', text: overview }]);
        })
        .catch(err => {
          console.error("Analysis failed:", err);
          toast({ variant: "destructive", title: "Analysis Failed", description: "I couldn't analyze the spreadsheet."});
          setMessages([{role: 'bot', text: "I'm ready to help. What would you like to do?"}]);
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else if (!open) {
      // Reset analysis state when sidebar closes
      hasAnalyzed.current = false;
    }
  }, [open, sheetData, toast]);


  useEffect(() => {
    if (aiCommand) {
        setCommand(aiCommand);
        setAiCommand(null); 
    }
  }, [aiCommand, setAiCommand]);
  
  useEffect(() => {
    if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTo({
            top: scrollAreaRef.current.scrollHeight,
            behavior: 'smooth',
        })
    }
  }, [messages]);

  const handleCommandSubmit = useCallback(async (currentCommand?: string) => {
    const commandToSubmit = typeof currentCommand === 'string' ? currentCommand : command;
    if (!commandToSubmit) return;

    setIsLoading(true);
    setMessages(prev => [...prev, { role: 'user', text: commandToSubmit }]);
    
    try {
      const res = await generateTaskFromCommand({ command: commandToSubmit });
      
      const botResponse = res.tasks.length > 0
        ? "Here are the tasks I've generated for you:\n- " + res.tasks.join("\n- ")
        : "I wasn't able to generate any tasks from your command. Could you try rephrasing it?";
      
      setMessages(prev => [...prev, { role: 'bot', text: botResponse }]);

    } catch (error) {
      console.error("AI Command failed:", error);
      const errorText = "I had trouble processing that. Please try again.";
      setMessages(prev => [...prev, { role: 'bot', text: errorText }]);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to process command. Please try again.",
      });
    } finally {
      setIsLoading(false);
      setCommand("");
    }
  }, [command, toast]);

  return (
    <div className="flex flex-col h-full bg-transparent text-foreground">
        <div className="flex items-center justify-between p-4 border-b border-border/50">
           <div className="flex items-center gap-2">
                <div className="p-2 bg-primary/20 rounded-lg">
                   <Bot className="h-5 w-5 text-primary" />
                </div>
                <h2 className="text-lg font-semibold">Genesis AI</h2>
            </div>
            <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" onClick={() => setSide(side === 'left' ? 'right' : 'left')}>
                    <MoveHorizontal className="h-5 w-5" />
                </Button>
            </div>
        </div>
        <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
            <div className="space-y-6">
                {messages.map((message, index) => (
                    <div key={index} className={cn("flex items-start gap-3", message.role === 'user' ? 'justify-end' : 'justify-start')}>
                       {message.role === 'bot' && <Avatar className="w-8 h-8 bg-muted"><AvatarFallback><Bot className="text-muted-foreground"/></AvatarFallback></Avatar>}
                        <div className={cn(
                            "p-3 rounded-2xl max-w-sm whitespace-pre-wrap text-sm leading-6",
                            message.role === 'user' ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-secondary rounded-bl-none'
                        )}>
                            <p dangerouslySetInnerHTML={{ __html: message.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br />') }} />
                        </div>
                       {message.role === 'user' && <Avatar className="w-8 h-8"><AvatarFallback><User /></AvatarFallback></Avatar>}
                    </div>
                ))}
                {isLoading && (
                    <div className="flex items-start gap-3 justify-start">
                         <Avatar className="w-8 h-8 bg-muted"><AvatarFallback><Bot className="text-muted-foreground" /></AvatarFallback></Avatar>
                        <div className="p-3 rounded-2xl max-w-sm bg-secondary rounded-bl-none flex items-center">
                            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                        </div>
                    </div>
                )}
            </div>
        </ScrollArea>
        <div className="relative p-4 border-t border-border/50">
            <Input
                placeholder="Ask Genesis anything..."
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !isLoading && handleCommandSubmit()}
                className="pr-10 h-11"
                disabled={isLoading}
            />
            <Button
                size="icon"
                variant="ghost"
                className="absolute right-5 top-1/2 -translate-y-1/2 h-8 w-8"
                onClick={() => handleCommandSubmit()}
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
  );
}
