import { AppointmentCalendar } from "@/components/calendar/appointment-calendar";

export default function CalendarPage() {
  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl">Appointment Calendar</h1>
      </div>
      <AppointmentCalendar />
    </main>
  );
}
