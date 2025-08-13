
"use client"

import { useState } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Calendar } from "@/components/ui/calendar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { PlusCircle, Clock, Video, User, Maximize, Minimize } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

const mockEvents = [
  {
    id: 1,
    title: "Project Alpha Kick-off",
    time: "10:00 AM - 11:00 AM",
    type: "meeting",
    attendees: ["You", "Jane Doe"],
    date: new Date(),
  },
  {
    id: 2,
    title: "Sync with Design Team",
    time: "2:00 PM - 2:30 PM",
    type: "meeting",
    attendees: ["You", "John Smith", "Emily White"],
    date: new Date(),
  },
  {
    id: 3,
    title: "Follow up with Innovate Inc.",
    time: "4:00 PM",
    type: "task",
    attendees: ["You"],
    date: new Date(),
  }
]

export function Scheduler({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const [date, setDate] = useState<Date | undefined>(new Date())
  const { toast } = useToast();
  const [isFullScreen, setIsFullScreen] = useState(false);
  
  const createEvent = () => {
    toast({
        title: "Event Created (Mock)",
        description: "Your new event has been added to the calendar.",
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
       <DialogContent 
        className={cn(
          "p-0 border-0 transition-all duration-300 ease-in-out",
          isFullScreen ? "w-screen h-screen max-w-full" : "sm:max-w-6xl"
        )}
        onInteractOutside={(e) => e.preventDefault()}
       >
        <div className="grid md:grid-cols-3 gap-0 h-full">
          <div className="md:col-span-1 flex flex-col gap-6 p-6 bg-secondary/30 rounded-l-lg">
            <Card>
              <CardContent className="p-0">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  className="p-0"
                  classNames={{
                    root: 'w-full',
                    month: 'w-full',
                    table: 'w-full',
                    head_row: 'w-full',
                    row: 'w-full',
                  }}
                />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Upcoming Events</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {mockEvents.slice(0, 2).map(event => (
                  <div key={event.id} className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-12 text-center border-r pr-4">
                      <p className="text-sm font-medium">{event.time.split(' ')[0]}</p>
                      <p className="text-xs text-muted-foreground">{event.time.split(' ')[1]}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold">{event.title}</h4>
                      <p className="text-sm text-muted-foreground flex items-center gap-2">
                        <User className="w-3 h-3" />
                        {event.attendees.join(', ')}
                      </p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <Card className="md:col-span-2 rounded-none border-0">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Today's Schedule</CardTitle>
                <CardDescription>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</CardDescription>
              </div>
                <div className="flex items-center gap-2">
                    <Dialog>
                        <DialogTrigger asChild>
                        <Button><PlusCircle className="h-4 w-4 mr-2" />Create Event</Button>
                        </DialogTrigger>
                        <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Create New Event</DialogTitle>
                            <DialogDescription>Fill in the details for your new event.</DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="title" className="text-right">Title</Label>
                            <Input id="title" placeholder="e.g. Team Meeting" className="col-span-3" />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="date" className="text-right">Date</Label>
                            <Input id="date" type="date" defaultValue={new Date().toISOString().split('T')[0]} className="col-span-3" />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="time" className="text-right">Time</Label>
                            <Input id="time" type="time" defaultValue="10:00" className="col-span-3" />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="submit" onClick={createEvent}>Save Event</Button>
                        </DialogFooter>
                        </DialogContent>
                    </Dialog>
                    <Button variant="ghost" size="icon" onClick={() => setIsFullScreen(!isFullScreen)}>
                        {isFullScreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {mockEvents.map(event => (
                  <div key={event.id} className="flex items-center gap-4 p-4 rounded-lg bg-secondary/50">
                    <div className="w-24 text-sm text-muted-foreground">
                      <Clock className="w-4 h-4 inline-block mr-2" />
                      {event.time}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">{event.title}</h3>
                      <div className="text-sm text-muted-foreground flex items-center gap-4 mt-1">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4" />
                          <span>{event.attendees.join(", ")}</span>
                        </div>
                        {event.type === 'meeting' && (
                          <div className="flex items-center gap-2">
                            <Video className="w-4 h-4" />
                            <span>Meeting</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div>
                      <Badge variant={event.type === 'meeting' ? 'default' : 'outline'}>
                        {event.type === 'meeting' ? 'Meeting' : 'Task'}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
       </DialogContent>
    </Dialog>
  )
}
