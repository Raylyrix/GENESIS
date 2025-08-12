"use client"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ArrowRight, Bot, KeyRound, Linkedin, Plus, Trash2, Webhook } from 'lucide-react'
import { useToast } from "@/hooks/use-toast"

const mockWorkflows = [
    { 
        trigger: { type: 'Spreadsheet', event: 'Row Updated' }, 
        action: { type: 'Email', event: 'Send Template' }
    },
    { 
        trigger: { type: 'Time', event: 'Every Day at 9am' }, 
        action: { type: 'LinkedIn', event: 'Scrape Profile' }
    }
];

export default function AutomationsPage() {
    const { toast } = useToast();

    const saveWorkflow = () => {
        toast({
            title: "Workflow Saved (Mock)",
            description: "Your new automation workflow has been saved.",
        });
    }

    const saveCredentials = () => {
         toast({
            title: "Credentials Saved (Mock)",
            description: "Your credentials have been securely saved.",
        });
    }


  return (
    <Tabs defaultValue="workflows" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="workflows">Workflows</TabsTrigger>
        <TabsTrigger value="credentials">Credentials</TabsTrigger>
      </TabsList>
      <TabsContent value="workflows">
        <Card>
          <CardHeader>
            <CardTitle>Workflow Automation</CardTitle>
            <CardDescription>
              Create IF/THEN automations to streamline your tasks.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-6 border rounded-lg space-y-4">
                <h3 className="font-semibold text-lg">Create New Workflow</h3>
                <div className="flex items-center gap-4">
                    <div className="w-full space-y-2">
                        <Label>IF (Trigger)</Label>
                        <Select>
                        <SelectTrigger><SelectValue placeholder="Select a trigger" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="spreadsheet">Spreadsheet Change</SelectItem>
                            <SelectItem value="time">Scheduled Time</SelectItem>
                            <SelectItem value="email">Email Received</SelectItem>
                        </SelectContent>
                        </Select>
                    </div>
                    <ArrowRight className="h-6 w-6 mt-8" />
                    <div className="w-full space-y-2">
                        <Label>THEN (Action)</Label>
                        <Select>
                        <SelectTrigger><SelectValue placeholder="Select an action" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="send-email">Send Email</SelectItem>
                            <SelectItem value="update-sheet">Update Spreadsheet</SelectItem>
                            <SelectItem value="scrape-web">Scrape Web Page</SelectItem>
                        </SelectContent>
                        </Select>
                    </div>
                </div>
                 <div className="flex items-center gap-4">
                     <Button variant="outline">
                        <Bot className="h-4 w-4 mr-2" />
                        Create with AI
                    </Button>
                    <Button onClick={saveWorkflow}>
                        <Plus className="h-4 w-4 mr-2" />
                        Save Workflow
                    </Button>
                 </div>
            </div>
            
            <div className="space-y-4">
                <h3 className="font-semibold text-lg">Active Workflows</h3>
                {mockWorkflows.map((flow, index) => (
                     <Card key={index} className="bg-secondary/50">
                        <CardContent className="p-4 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="flex items-center gap-2 font-medium">
                                    <Webhook className="h-5 w-5 text-primary" />
                                    <span>{flow.trigger.event}</span>
                                </div>
                                <ArrowRight className="h-5 w-5 text-muted-foreground" />
                                <div className="flex items-center gap-2 font-medium">
                                    <Bot className="h-5 w-5 text-accent" />
                                    <span>{flow.action.event}</span>
                                </div>
                            </div>
                            <Button variant="ghost" size="icon">
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </CardContent>
                     </Card>
                ))}
            </div>
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="credentials">
        <Card>
          <CardHeader>
            <CardTitle>Manage Credentials</CardTitle>
            <CardDescription>
              Securely store and manage your credentials for automations.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-6 border rounded-lg space-y-4">
              <h3 className="font-semibold text-lg flex items-center gap-2"><Linkedin className="h-5 w-5"/>LinkedIn Credentials</h3>
              <div className="space-y-2">
                <Label htmlFor="linkedin-email">Email</Label>
                <Input id="linkedin-email" type="email" placeholder="you@linkedin.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="linkedin-password">Password</Label>
                <Input id="linkedin-password" type="password" />
              </div>
               <Button onClick={saveCredentials}><KeyRound className="h-4 w-4 mr-2"/>Save Credentials</Button>
            </div>
             <div className="p-6 border rounded-lg space-y-4">
              <h3 className="font-semibold text-lg flex items-center gap-2"><Webhook className="h-5 w-5"/>API Keys</h3>
              <div className="space-y-2">
                <Label htmlFor="api-name">Service Name</Label>
                <Input id="api-name" placeholder="e.g. OpenAI" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="api-key">API Key</Label>
                <Input id="api-key" type="password" />
              </div>
               <Button onClick={saveCredentials}><KeyRound className="h-4 w-4 mr-2"/>Save API Key</Button>
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
