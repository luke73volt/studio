'use server';

/**
 * @fileOverview An AI agent that suggests optimal appointment times based on existing schedule data.
 *
 * - suggestSchedule - A function that handles the schedule suggestion process.
 * - SuggestScheduleInput - The input type for the suggestSchedule function.
 * - SuggestScheduleOutput - The return type for the suggestSchedule function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestScheduleInputSchema = z.object({
  scheduleData: z
    .string()
    .describe(
      'A string containing existing schedule data, including appointments with dates, times, and durations.'
    ),
  appointmentDetails: z
    .string()
    .describe(
      'A string containing details of the appointment to be scheduled, including desired duration and any preferences.'
    ),
});
export type SuggestScheduleInput = z.infer<typeof SuggestScheduleInputSchema>;

const SuggestScheduleOutputSchema = z.object({
  suggestedTimes: z
    .string()
    .describe(
      'A string containing suggested optimal appointment times, along with reasoning for each suggestion.'
    ),
});
export type SuggestScheduleOutput = z.infer<typeof SuggestScheduleOutputSchema>;

export async function suggestSchedule(input: SuggestScheduleInput): Promise<SuggestScheduleOutput> {
  return suggestScheduleFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestSchedulePrompt',
  input: {schema: SuggestScheduleInputSchema},
  output: {schema: SuggestScheduleOutputSchema},
  prompt: `You are an AI scheduling assistant.  Given the existing schedule data and details of the appointment to be scheduled, you will suggest optimal appointment times to minimize conflicts and maximize efficiency.

Existing Schedule Data: {{{scheduleData}}}
Appointment Details: {{{appointmentDetails}}}

Suggested Appointment Times:`,
});

const suggestScheduleFlow = ai.defineFlow(
  {
    name: 'suggestScheduleFlow',
    inputSchema: SuggestScheduleInputSchema,
    outputSchema: SuggestScheduleOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
