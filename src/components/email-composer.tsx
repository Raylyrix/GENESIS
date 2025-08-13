
"use client"
import { useState, useMemo } from 'react';
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Send, Mail, Paperclip, Minimize, Maximize, Clock, Users, Wand2, Sheet, Sparkles, Loader2, Info } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger, DialogHeader, DialogFooter } from "@/components/ui/dialog";
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { useApp } from '@/context/app-context';
import { generateEmail } from '@/ai/flows/generate-email';
import { enhanceEmail } from '@/ai/flows/enhance-email';
import { ScrollArea } from './ui/scroll-area';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';


function ConnectAccountDialog({children}: {children: React.ReactNode}) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
             <DialogContent>
                <DialogHeader>
                <DialogTitle>Connect Gmail Account</DialogTitle>
                <DialogDescription>
                    To send emails through Gmail, you need to create an App Password.
                </DialogDescription>
                </DialogHeader>
                <Alert>
                <Info className="h-4 w-4" />
                <AlertTitle>What is an App Password?</AlertTitle>
                <AlertDescription>
                    An App Password is a 16-digit passcode that gives a less secure app or device permission to access your Google Account. It can only be used with accounts that have 2-Step Verification turned on.
                </AlertDescription>
                </Alert>
                <div className="space-y-2">
                <Label htmlFor="app-password">Gmail App Password</Label>
                <Input id="app-password" type="password" placeholder="xxxx xxxx xxxx xxxx" />
                </div>
                <DialogFooter>
                <Button>Connect Account</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

function GenerateEmailDialog({ onGenerate }: { onGenerate: (prompt: string) => Promise<void>}) {
    const [generatePrompt, setGeneratePrompt] = useState("");
    const [isGenerating, setIsGenerating] = useState(false);

    const handleGenerateClick = async () => {
        setIsGenerating(true);
        await onGenerate(generatePrompt);
        setIsGenerating(false);
        setGeneratePrompt("");
        // Here we assume the parent dialog will be closed by the onGenerate function if needed
    }

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline"><Wand2 className="h-4 w-4 mr-2" />AI Generate</Button>
            </DialogTrigger>
            <DialogContent>
                 <DialogHeader>
                    <DialogTitle>Generate Email with Genesis AI</DialogTitle>
                    <DialogDescription>Describe the email you want to write, and Genesis will draft it for you.</DialogDescription>
                </DialogHeader>
                 <Textarea 
                    placeholder="e.g., Write a follow-up email to a potential client I met at the conference yesterday."
                    value={generatePrompt}
                    onChange={e => setGeneratePrompt(e.target.value)}
                    rows={4}
                 />
                 <DialogFooter>
                    <Button onClick={handleGenerateClick} disabled={isGenerating || !generatePrompt}>
                        {isGenerating && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                        Generate
                    </Button>
                 </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}


export function EmailComposer({ 
    open, 
    onOpenChange,
    placeholders,
    firstRowData
}: { 
    open: boolean, 
    onOpenChange: (open: boolean) => void,
    placeholders: string[],
    firstRowData: Record<string, string> 
}) {
  const { toast } = useToast();
  const [subject, setSubject] = useState("");
  const [to, setTo] = useState("");
  const [message, setMessage] = useState("Hi {{FirstName}},\n\nI'm reaching out from Cognito Canvas...");
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isScheduling, setIsScheduling] = useState(false);
  const [isBatching, setIsBatching] = useState(false);
  const [batchSize, setBatchSize] = useState(10);
  const [delay, setDelay] = useState(5);
  const [scheduledDate, setScheduledDate] = useState<Date | undefined>();
  const { sheetData } = useApp();
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);


  const handleSendEmail = () => {
    let description = "Your email has been successfully sent.";
    if (isScheduling && scheduledDate) {
        description = `Your email is scheduled to be sent on ${format(scheduledDate, "PPP 'at' p")}.`;
    } else if (isBatching) {
        description = `Your batch emails are being sent for ${Object.keys(sheetData || {}).length -1} contacts with a ${delay}s delay between each.`
    }
    toast({
      title: "Email Sent (Mock)",
      description: description,
    });
    onOpenChange(false);
  };
  
  const handleLoadFromSheet = () => {
    const emailKey = Object.keys(firstRowData).find(k => k.toLowerCase().includes('email'));
    if (emailKey) {
        const emailValue = Object.entries(firstRowData).find(([key, value]) => key.toLowerCase().includes('email'))?.[1];
        if (emailValue) {
          setTo(emailValue);
          toast({ title: "Contact Loaded", description: "Contact from the first row of the spreadsheet has been loaded."});
        }
    } else {
        toast({ variant: 'destructive', title: "Email Not Found", description: "Could not find a column with 'email' in the header."});
    }
  };

  const insertPlaceholder = (placeholder: string) => {
    setMessage(prev => `${prev}${placeholder}`);
  };

  const previewMessage = useMemo(() => {
    return Object.entries(firstRowData).reduce((acc, [placeholder, value]) => {
        return acc.replace(new RegExp(placeholder.replace(/\{/g, '\\{').replace(/\}/g, '\\}'), 'g'), value || "");
    }, message);
  }, [message, firstRowData]);

  const previewSubject = useMemo(() => {
    return Object.entries(firstRowData).reduce((acc, [placeholder, value]) => {
        return acc.replace(new RegExp(placeholder.replace(/\{/g, '\\{').replace(/\}/g, '\\}'), 'g'), value || "");
    }, subject);
  }, [subject, firstRowData]);
  
  const handleGenerate = async (prompt: string) => {
      if (!prompt) return;
      setIsGenerating(true);
      try {
          const res = await generateEmail({ 
              prompt: prompt, 
              spreadsheetContext: JSON.stringify(firstRowData) 
          });
          setSubject(res.subject);
          setMessage(res.body);
          toast({ title: 'Email Generated', description: 'The AI has drafted an email for you.' });
      } catch (err) {
          toast({ variant: 'destructive', title: 'Generation Failed', description: 'The AI could not generate an email.' });
      } finally {
          setIsGenerating(false);
      }
  }

  const handleEnhance = async () => {
      setIsEnhancing(true);
      try {
          const res = await enhanceEmail({ subject, body: message });
          setSubject(res.enhancedSubject);
          setMessage(res.enhancedBody);
          toast({ title: 'Email Enhanced', description: 'The AI has improved your draft.' });
      } catch (err) {
          toast({ variant: 'destructive', title: 'Enhancement Failed', description: 'The AI could not enhance the email.' });
      } finally {
          setIsEnhancing(false);
      }
  }


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        className={cn(
          "p-0 border-0 transition-all duration-300 ease-in-out bg-secondary/80 backdrop-blur-xl",
          isFullScreen ? "w-screen h-screen max-w-full rounded-none" : "sm:max-w-6xl rounded-2xl"
        )}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-0 h-full">
          <Card className={cn("lg:col-span-3 rounded-none border-0 flex flex-col bg-transparent", isFullScreen && "h-full")}>
            <CardHeader className="flex flex-row justify-between items-center p-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                 <div className="p-2 bg-primary/20 rounded-lg">
                    <Mail className="h-5 w-5 text-primary" />
                 </div>
                <div>
                    <DialogTitle className="text-lg text-foreground">Compose Email</DialogTitle>
                    <DialogDescription className="sr-only">Compose and send emails, with options for scheduling, batching, and using templates.</DialogDescription>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setIsFullScreen(!isFullScreen)}>
                {isFullScreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
              </Button>
            </CardHeader>
            <CardContent className="p-4 space-y-4 flex-1">
              <div className="grid grid-cols-[80px_1fr] items-center gap-2">
                <Label htmlFor="from" className="text-right text-muted-foreground">From</Label>
                 <Select defaultValue="account1">
                    <SelectTrigger>
                        <SelectValue placeholder="Select account" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="account1">You (user@cognito.app)</SelectItem>
                        <SelectItem value="account2">Support (support@cognito.app)</SelectItem>
                        <ConnectAccountDialog>
                            <Button variant="ghost" className="w-full justify-start pl-2 text-primary">Connect new account...</Button>
                        </ConnectAccountDialog>
                    </SelectContent>
                </Select>
              </div>
               <div className="grid grid-cols-[80px_1fr] items-center gap-2">
                <Label htmlFor="to" className="text-right text-muted-foreground">To</Label>
                <div className="flex items-center gap-2">
                    <Input id="to" placeholder="recipient@example.com" className="flex-1" value={to} onChange={(e) => setTo(e.target.value)} />
                    <Button variant="secondary" onClick={handleLoadFromSheet} disabled={!Object.keys(firstRowData).length}>
                        <Sheet className="w-4 h-4 mr-2" />
                        From Sheet
                    </Button>
                </div>
              </div>
              <div className="grid grid-cols-[80px_1fr] items-center gap-2">
                <Label htmlFor="subject" className="text-right text-muted-foreground">Subject</Label>
                <Input id="subject" placeholder="Your subject line" value={subject} onChange={(e) => setSubject(e.target.value)} />
              </div>
              <div className="space-y-2 h-full flex flex-col relative">
                <Textarea 
                  id="message" 
                  placeholder="Type your message here..." 
                  className="flex-1 bg-card/50 min-h-[300px] pr-12"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
                 <Button variant="ghost" size="icon" className="absolute top-2 right-2 text-muted-foreground hover:text-primary" onClick={handleEnhance} disabled={isEnhancing}>
                    {isEnhancing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                </Button>
              </div>
            </CardContent>
            <CardFooter className="flex justify-between p-4 border-t border-white/10">
                <div className="flex items-center gap-2">
                    <Button variant="outline"><Paperclip className="h-4 w-4 mr-2" />Attach File</Button>
                    <GenerateEmailDialog onGenerate={handleGenerate} />
                </div>
                <Button onClick={handleSendEmail} size="lg" className="bg-primary hover:bg-primary/90">
                    <Send className="h-4 w-4 mr-2" />
                    {isScheduling ? "Schedule Email" : "Send Email"}
                </Button>
            </CardFooter>
          </Card>
          
          <div className="lg:col-span-2 space-y-4 p-4 lg:border-l border-white/10 overflow-y-auto">
            <Card className="bg-card/30">
              <CardHeader>
                <DialogTitle className="text-base flex items-center gap-2"><Sparkles className="text-primary"/>Live Preview</DialogTitle>
                <DialogDescription>Previewing with data from Sheet: Row 2</DialogDescription>
              </CardHeader>
              <CardContent className="text-sm space-y-2">
                 <p className="font-semibold text-foreground">{previewSubject}</p>
                 <ScrollArea className="h-48">
                    <p className="text-muted-foreground whitespace-pre-wrap">{previewMessage}</p>
                 </ScrollArea>
              </CardContent>
            </Card>
            <Card className="bg-card/30">
              <CardHeader>
                <DialogTitle className="text-base">Placeholders from Sheet</DialogTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-2">
                {placeholders.length > 0 ? placeholders.map(key => (
                     <Button key={key} variant="secondary" size="sm" onClick={() => insertPlaceholder(key)}>{key.replace(/[{}]/g, '')}</Button>
                )) : <p className="text-sm text-muted-foreground col-span-2">No placeholders found in the spreadsheet header (Row 1).</p>}
              </CardContent>
            </Card>
             <Card className="bg-card/30">
                <CardHeader>
                    <DialogTitle className="text-base">Sending Options</DialogTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="batch-sending" className="flex items-center gap-2"><Users className="w-4 h-4"/>Batch Sending</Label>
                        <Switch id="batch-sending" checked={isBatching} onCheckedChange={setIsBatching}/>
                    </div>
                    {isBatching && (
                        <div className="space-y-2 pl-6">
                            <div className="grid grid-cols-2 items-center">
                                <Label>Batch Size</Label>
                                <Input type="number" value={batchSize} onChange={e => setBatchSize(Number(e.target.value))} />
                            </div>
                            <div className="grid grid-cols-2 items-center">
                                <Label>Delay (sec)</Label>
                                <Input type="number" value={delay} onChange={e => setDelay(Number(e.target.value))} />
                            </div>
                        </div>
                    )}
                    <div className="flex items-center justify-between">
                        <Label htmlFor="schedule-send" className="flex items-center gap-2"><Clock className="w-4 h-4"/>Schedule Send</Label>
                        <Switch id="schedule-send" checked={isScheduling} onCheckedChange={setIsScheduling} />
                    </div>
                     {isScheduling && (
                        <div className="pl-6">
                             <Popover>
                                <PopoverTrigger asChild>
                                <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !scheduledDate && "text-muted-foreground")}>
                                    <Clock className="mr-2 h-4 w-4" />
                                    {scheduledDate ? format(scheduledDate, "PPP 'at' p") : <span>Pick a date and time</span>}
                                </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                    <Calendar mode="single" selected={scheduledDate} onSelect={setScheduledDate} initialFocus />
                                    <div className="p-2 border-t border-border">
                                        <Input type="time" onChange={(e) => {
                                            const [hours, minutes] = e.target.value.split(':').map(Number);
                                            setScheduledDate(d => {
                                                const newDate = d ? new Date(d) : new Date();
                                                newDate.setHours(hours, minutes);
                                                return newDate;
                                            })
                                        }}/>
                                    </div>
                                </PopoverContent>
                            </Popover>
                        </div>
                    )}
                </CardContent>
             </Card>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
