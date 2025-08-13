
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
import { Send, Mail, Paperclip, Minimize, Maximize, Clock, Users, Wand2, Sheet, Sparkles } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';

// Mock data from spreadsheet for preview
const firstRowData = {
  '{{FirstName}}': 'Jane',
  '{{LastName}}': 'Doe',
  '{{CompanyName}}': 'Innovate Inc.',
  '{{JobTitle}}': 'Lead Developer',
  '{{Email}}': 'jane.doe@innovate.com',
};


export function EmailComposer({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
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


  const handleSendEmail = () => {
    let description = "Your email has been successfully sent.";
    if (isScheduling && scheduledDate) {
        description = `Your email is scheduled to be sent on ${format(scheduledDate, "PPP 'at' p")}.`;
    } else if (isBatching) {
        description = `Your batch emails are being sent with a ${delay}s delay between each.`
    }
    toast({
      title: "Email Sent (Mock)",
      description: description,
    });
    onOpenChange(false);
  };
  
  const handleLoadFromSheet = () => {
    setTo(firstRowData['{{Email}}']);
    toast({ title: "Contacts Loaded", description: "Contact from the first row of the spreadsheet has been loaded."});
  };

  const insertPlaceholder = (placeholder: string) => {
    setMessage(prev => `${prev}${placeholder}`);
  };

  const previewMessage = useMemo(() => {
    return Object.entries(firstRowData).reduce((acc, [placeholder, value]) => {
        return acc.replace(new RegExp(placeholder, 'g'), value);
    }, message);
  }, [message]);

  const previewSubject = useMemo(() => {
    return Object.entries(firstRowData).reduce((acc, [placeholder, value]) => {
        return acc.replace(new RegExp(placeholder, 'g'), value);
    }, subject);
  }, [subject]);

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
                    </SelectContent>
                </Select>
              </div>
               <div className="grid grid-cols-[80px_1fr] items-center gap-2">
                <Label htmlFor="to" className="text-right text-muted-foreground">To</Label>
                <div className="flex items-center gap-2">
                    <Input id="to" placeholder="recipient@example.com" className="flex-1" value={to} onChange={(e) => setTo(e.target.value)} />
                    <Button variant="secondary" onClick={handleLoadFromSheet}>
                        <Sheet className="w-4 h-4 mr-2" />
                        From Sheet
                    </Button>
                </div>
              </div>
              <div className="grid grid-cols-[80px_1fr] items-center gap-2">
                <Label htmlFor="subject" className="text-right text-muted-foreground">Subject</Label>
                <Input id="subject" placeholder="Your subject line" value={subject} onChange={(e) => setSubject(e.target.value)} />
              </div>
              <div className="space-y-2 h-full flex flex-col">
                <Textarea 
                  id="message" 
                  placeholder="Type your message here..." 
                  className="flex-1 bg-card/50 min-h-[300px]"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>
            </CardContent>
            <CardFooter className="flex justify-between p-4 border-t border-white/10">
                <div className="flex items-center gap-2">
                    <Button variant="outline"><Paperclip className="h-4 w-4 mr-2" />Attach File</Button>
                    <Button variant="outline"><Wand2 className="h-4 w-4 mr-2" />AI Generate</Button>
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
                <DialogDescription>Previewing with data from Sheet1: Row 1</DialogDescription>
              </CardHeader>
              <CardContent className="text-sm space-y-2">
                 <p className="font-semibold text-foreground">{previewSubject}</p>
                 <p className="text-muted-foreground whitespace-pre-wrap">{previewMessage}</p>
              </CardContent>
            </Card>
            <Card className="bg-card/30">
              <CardHeader>
                <DialogTitle className="text-base">Placeholders</DialogTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-2">
                {Object.keys(firstRowData).map(key => (
                     <Button key={key} variant="secondary" size="sm" onClick={() => insertPlaceholder(key)}>{key.replace(/[{}]/g, '')}</Button>
                ))}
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
