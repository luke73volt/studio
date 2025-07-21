"use client";

import { useState } from "react";
import { format } from "date-fns";
import { PlusCircle, Calendar as CalendarIcon } from "lucide-react";

import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AddAppointmentForm } from "./add-appointment-form";
import { Appointment } from "@/lib/types";
import { Badge } from "@/components/ui/badge";

const initialAppointments: Appointment[] = [
  {
    id: "1",
    title: "Team Standup",
    date: new Date(),
    startTime: "09:00",
    endTime: "09:30",
  },
  {
    id: "2",
    title: "Design Review",
    date: new Date(),
    startTime: "11:00",
    endTime: "12:00",
    notes: "Review new dashboard mockups.",
  },
];

export function AppointmentCalendar() {
  const [appointments, setAppointments] =
    useState<Appointment[]>(initialAppointments);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    new Date()
  );
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleAddAppointment = (appointment: Appointment) => {
    setAppointments((prev) => [...prev, appointment]);
  };

  const appointmentsOnSelectedDay = appointments
    .filter(
      (app) =>
        selectedDate &&
        format(app.date, "yyyy-MM-dd") === format(selectedDate, "yyyy-MM-dd")
    )
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  return (
    <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card>
          <CardContent className="p-2 md:p-6">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              className="w-full"
              components={{
                DayContent: ({ date }) => {
                  const hasAppointment = appointments.some(
                    (app) => format(app.date, "yyyy-MM-dd") === format(date, "yyyy-MM-dd")
                  );
                  return (
                    <div className="relative h-full w-full">
                      <p>{date.getDate()}</p>
                      {hasAppointment && (
                        <span className="absolute bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-accent" />
                      )}
                    </div>
                  );
                },
              }}
            />
          </CardContent>
        </Card>
      </div>
      <div>
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="flex justify-between items-center">
              <span>
                Schedule for{" "}
                <time dateTime={selectedDate?.toISOString()}>
                  {selectedDate ? format(selectedDate, "PPP") : "..."}
                </time>
              </span>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="icon" variant="outline">
                    <PlusCircle className="h-4 w-4" />
                    <span className="sr-only">Add Appointment</span>
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>
                      Add Appointment for {selectedDate ? format(selectedDate, "PPP") : ""}
                    </DialogTitle>
                  </DialogHeader>
                  <AddAppointmentForm
                    date={selectedDate || new Date()}
                    appointments={appointments}
                    onAddAppointment={handleAddAppointment}
                    onClose={() => setIsDialogOpen(false)}
                  />
                </DialogContent>
              </Dialog>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {appointmentsOnSelectedDay.length > 0 ? (
              <ul className="space-y-4">
                {appointmentsOnSelectedDay.map((app) => (
                  <li
                    key={app.id}
                    className="flex items-start space-x-4 rounded-lg border p-4"
                  >
                    <div className="flex-shrink-0 text-center">
                        <p className="text-sm font-medium">{app.startTime}</p>
                        <p className="text-xs text-muted-foreground">to</p>
                        <p className="text-sm font-medium">{app.endTime}</p>
                    </div>
                    <div className="flex-grow">
                      <h3 className="font-semibold">{app.title}</h3>
                      {app.notes && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {app.notes}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-48">
                <CalendarIcon className="h-12 w-12 mb-4" />
                <p>No appointments for this day.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
