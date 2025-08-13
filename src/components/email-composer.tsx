
"use client"
import { useState } from 'react';
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Send, Mail, Code, User, Building, Paperclip, Minimize, Maximize } from 'lucide-react';
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { cn } from '@/lib/utils';

export function EmailComposer({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const { toast } = useToast();
  const [message, setMessage] = useState("");
  const [isFullScreen, setIsFullScreen] = useState(false);

  const handleSendEmail = () => {
    toast({
      title: "Email Sent (Mock)",
      description: "Your email has been successfully sent.",
    });
    onOpenChange(false);
  };

  const insertPlaceholder = (placeholder: string) => {
    setMessage(prev => `${prev}{{${placeholder}}}`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        className={cn(
          "p-0 border-0 transition-all duration-300 ease-in-out",
          isFullScreen ? "w-screen h-screen max-w-full" : "sm:max-w-4xl"
        )}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-0 h-full">
          <Card className={cn("lg:col-span-2 rounded-none border-0 flex flex-col", isFullScreen && "h-full")}>
            <CardHeader className="flex flex-row justify-between items-center">
              <div>
                <CardTitle>Compose Email</CardTitle>
                <CardDescription>
                  Craft and send emails directly from your workspace.
                </CardDescription>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setIsFullScreen(!isFullScreen)}>
                {isFullScreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
              </Button>
            </CardHeader>
            <CardContent className="space-y-4 flex-1">
              <div className="space-y-2">
                <Label htmlFor="to">To</Label>
                <Input id="to" placeholder="recipient@example.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input id="subject" placeholder="Your subject line" />
              </div>
              <div className="space-y-2 h-full flex flex-col">
                <Label htmlFor="message">Message</Label>
                <Textarea 
                  id="message" 
                  placeholder="Type your message here..." 
                  className="flex-1"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
                <Button variant="outline"><Paperclip className="h-4 w-4 mr-2" />Attach File</Button>
                <Button onClick={handleSendEmail}><Send className="h-4 w-4 mr-2" />Send Email</Button>
            </CardFooter>
          </Card>
          
          <div className="space-y-6 p-6 bg-secondary/50 rounded-r-lg">
            <Card>
              <CardHeader>
                <CardTitle>Connect Accounts</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button className="w-full" variant="outline">
                  <svg role="img" viewBox="0 0 24 24" className="w-4 h-4 mr-2" xmlns="http://www.w3.org/2000/svg"><title>Gmail</title><path d="M24 4.5v15c0 .85-.65 1.5-1.5 1.5H1.5C.65 21 0 20.35 0 19.5v-15C0 3.65.65 3 1.5 3H22.5c.85 0 1.5.65 1.5 1.5zM22.5 6l-10.5 7L1.5 6v2l10.5 7L22.5 8V6z" fill="currentColor"/></svg>
                  Connect Gmail
                </Button>
                <Button className="w-full" variant="outline">
                  <svg role="img" viewBox="0 0 24 24" className="w-4 h-4 mr-2" xmlns="http://www.w3.org/2000/svg"><title>Microsoft Outlook</title><path d="M2.57 6.44a1.05 1.05 0 0 0-.01 1.48l7.24 7.24a1.86 1.86 0 0 0 2.62 0l7.24-7.24a1.05 1.05 0 0 0-1.48-1.48L11 13.56l-3.2-3.2-3.24-3.23a1.05 1.05 0 0 0-1.99.31zM1.5 21h13.64a1.5 1.5 0 0 0 1.06-.44l5.86-5.86A1.5 1.5 0 0 0 22.5 13.64V4.5A1.5 1.5 0 0 0 21 3H3a1.5 1.5 0 0 0-1.5 1.5v15A1.5 1.5 0 0 0 1.5 21z" fill="currentColor"/></svg>
                  Connect Outlook
                </Button>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Placeholders</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-2">
                <Button variant="secondary" size="sm" onClick={() => insertPlaceholder('firstName')}><User className="h-4 w-4 mr-2" />First Name</Button>
                <Button variant="secondary" size="sm" onClick={() => insertPlaceholder('companyName')}><Building className="h-4 w-4 mr-2" />Company</Button>
                <Button variant="secondary" size="sm" onClick={() => insertPlaceholder('jobTitle')}><Code className="h-4 w-4 mr-2" />Job Title</Button>
                <Button variant="secondary" size="sm" onClick={() => insertPlaceholder('customField')}><Code className="h-4 w-4 mr-2" />Custom</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
