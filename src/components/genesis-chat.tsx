
"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, CornerDownLeft, Sparkles, User, Bot } from "lucide-react";
import { generateTaskFromCommand, GenerateTaskFromCommandOutput } from "@/ai/flows/generate-task-from-command";
import { useToast } from "@/hooks/use-toast";
import { useApp } from "@/context/app-context";
import { ScrollArea } from "./ui/scroll-area";
import { cn } from "@/lib/utils";

type Message = {
    role: 'user' | 'bot';
    text: string;
}

export function GenesisChat() {
  const [command, setCommand] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const { toast } = useToast();
  const { aiCommand, setAiCommand } = useApp();
  const scrollAreaRef = useRef<HTMLDivElement>(null);


  useEffect(() => {
    if (aiCommand) {
        setCommand(aiCommand);
        // Clear the command from context so it doesn't re-trigger
        setAiCommand(null); 
        // Optionally, submit the command directly
        // handleCommandSubmit(aiCommand);
    }
  }, [aiCommand, setAiCommand]);
  
  useEffect(() => {
    // Scroll to the bottom whenever messages change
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

  const handleCommandChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCommand(e.target.value);
  };

  return (
    <div className="flex flex-col h-full p-2">
        <ScrollArea className="flex-1 p-2" ref={scrollAreaRef}>
            <div className="space-y-4">
                {messages.map((message, index) => (
                    <div key={index} className={cn("flex items-start gap-3", message.role === 'user' ? 'justify-end' : 'justify-start')}>
                       {message.role === 'bot' && <Avatar className="w-8 h-8"><AvatarFallback><Bot /></AvatarFallback></Avatar>}
                        <div className={cn(
                            "p-3 rounded-2xl max-w-sm whitespace-pre-wrap",
                            message.role === 'user' ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-muted rounded-bl-none'
                        )}>
                            <p className="text-sm">{message.text}</p>
                        </div>
                       {message.role === 'user' && <Avatar className="w-8 h-8"><AvatarFallback><User /></AvatarFallback></Avatar>}
                    </div>
                ))}
                {isLoading && (
                    <div className="flex items-start gap-3 justify-start">
                         <Avatar className="w-8 h-8"><AvatarFallback><Bot /></AvatarFallback></Avatar>
                        <div className="p-3 rounded-2xl max-w-sm bg-muted rounded-bl-none flex items-center">
                            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                        </div>
                    </div>
                )}
            </div>
        </ScrollArea>
        <div className="relative mt-4">
        <Input
            placeholder="Ask Genesis anything..."
            value={command}
            onChange={handleCommandChange}
            onKeyDown={(e) => e.key === "Enter" && !isLoading && handleCommandSubmit()}
            className="pr-10"
            disabled={isLoading}
        />
        <Button
            size="icon"
            variant="ghost"
            className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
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

