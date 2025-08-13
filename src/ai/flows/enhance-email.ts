
'use server';

/**
 * @fileOverview An AI agent that enhances and refines user-drafted emails.
 *
 * - enhanceEmail - A function that handles the email enhancement process.
 * - EnhanceEmailInput - The input type for the enhanceEmail function.
 * - EnhanceEmailOutput - The return type for the enhanceEmail function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const EnhanceEmailInputSchema = z.object({
  subject: z.string().describe('The current subject of the email draft.'),
  body: z.string().describe('The current body of the email draft.'),
});
export type EnhanceEmailInput = z.infer<typeof EnhanceEmailInputSchema>;

export const EnhanceEmailOutputSchema = z.object({
  enhancedSubject: z.string().describe('The AI-enhanced subject line.'),
  enhancedBody: z.string().describe('The AI-enhanced email body.'),
});
export type EnhanceEmailOutput = z.infer<typeof EnhanceEmailOutputSchema>;


const enhanceEmailPrompt = ai.definePrompt({
  name: 'enhanceEmailPrompt',
  input: {schema: EnhanceEmailInputSchema},
  output: {schema: EnhanceEmailOutputSchema},
  prompt: `You are an expert copy editor. Your task is to enhance an email draft provided by a user.

Review the following email draft and improve it by:
- Correcting any spelling, grammar, or punctuation errors.
- Improving clarity, conciseness, and overall readability.
- Refining the tone to be professional and engaging.
- Do not change the core meaning or intent of the message.

Return the enhanced subject and body.

Original Subject: {{{subject}}}
Original Body:
{{{body}}}
`,
});


export async function enhanceEmail(input: EnhanceEmailInput): Promise<EnhanceEmailOutput> {
  const enhanceEmailFlow = ai.defineFlow(
    {
      name: 'enhanceEmailFlow',
      inputSchema: EnhanceEmailInputSchema,
      outputSchema: EnhanceEmailOutputSchema,
    },
    async (flowInput) => {
      const { output } = await enhanceEmailPrompt(flowInput);
      return output!;
    }
  );
  return enhanceEmailFlow(input);
}
