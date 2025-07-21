"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Wand2, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Appointment } from "@/lib/types";
import { suggestSchedule } from "@/ai/flows/suggest-schedule";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const appointmentFormSchema = z.object({
  title: z.string().min(2, {
    message: "Title must be at least 2 characters.",
  }),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: "Invalid time format (HH:MM)",
  }),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: "Invalid time format (HH:MM)",
  }),
  notes: z.string().optional(),
});

type AppointmentFormValues = z.infer<typeof appointmentFormSchema>;

interface AddAppointmentFormProps {
  date: Date;
  appointments: Appointment[];
  onAddAppointment: (appointment: Appointment) => void;
  onClose: () => void;
}

export function AddAppointmentForm({
  date,
  appointments,
  onAddAppointment,
  onClose,
}: AddAppointmentFormProps) {
  const { toast } = useToast();
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [suggestion, setSuggestion] = useState<string | null>(null);

  const form = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentFormSchema),
    defaultValues: {
      title: "",
      startTime: "",
      endTime: "",
      notes: "",
    },
  });

  const handleSuggestTime = async () => {
    setIsSuggesting(true);
    setSuggestion(null);
    const formData = form.getValues();
    const duration =
      formData.startTime && formData.endTime
        ? "an appointment" // Simplified for demo
        : "an appointment of about 1 hour";

    try {
      const scheduleData = appointments.length > 0
        ? appointments
          .map(
            (a) =>
              `- ${a.title} at ${a.startTime}-${a.endTime} on ${a.date.toLocaleDateString()}`
          )
          .join("\n")
        : "The schedule is currently empty.";

      const result = await suggestSchedule({
        scheduleData,
        appointmentDetails: `Suggest times for ${duration} on ${date.toLocaleDateString()}.`,
      });

      setSuggestion(result.suggestedTimes);
    } catch (error) {
      console.error("AI suggestion failed:", error);
      toast({
        variant: "destructive",
        title: "AI Suggestion Failed",
        description: "Could not get suggestions. Please try again.",
      });
    } finally {
      setIsSuggesting(false);
    }
  };

  function onSubmit(data: AppointmentFormValues) {
    const newAppointment: Appointment = {
      id: crypto.randomUUID(),
      date,
      ...data,
    };
    onAddAppointment(newAppointment);
    toast({
      title: "Appointment Created",
      description: `Scheduled "${data.title}" on ${date.toLocaleDateString()}.`,
    });
    onClose();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Meeting with Client" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="startTime"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Start Time</FormLabel>
                <FormControl>
                  <Input type="time" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="endTime"
            render={({ field }) => (
              <FormItem>
                <FormLabel>End Time</FormLabel>
                <FormControl>
                  <Input type="time" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes</FormLabel>
              <FormControl>
                <Textarea placeholder="Optional notes about the appointment" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {suggestion && (
          <Alert>
            <Wand2 className="h-4 w-4" />
            <AlertTitle>AI Suggestion</AlertTitle>
            <AlertDescription>{suggestion}</AlertDescription>
          </Alert>
        )}

        <div className="flex justify-between items-center pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={handleSuggestTime}
            disabled={isSuggesting}
          >
            {isSuggesting ? (
              <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Wand2 className="mr-2 h-4 w-4" />
            )}
            Suggest Times
          </Button>
          <div className="flex gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Add Appointment</Button>
          </div>
        </div>
      </form>
    </Form>
  );
}
