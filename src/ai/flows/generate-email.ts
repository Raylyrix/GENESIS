
'use server';

/**
 * @fileOverview An AI agent that generates email drafts from a user's prompt.
 *
 * - generateEmail - A function that handles the email generation process.
 * - GenerateEmailInput - The input type for the generateEmail function.
 * - GenerateEmailOutput - The return type for the generateEmail function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const GenerateEmailInputSchema = z.object({
  prompt: z.string().describe('The user\'s instruction for the email to be generated. For example: "Write an email to my professor to let them know I will be absent."'),
  spreadsheetContext: z.string().optional().describe('Optional: A JSON string of the first few rows of spreadsheet data to provide context for placeholders like {{FirstName}} or {{CompanyName}}.'),
});
export type GenerateEmailInput = z.infer<typeof GenerateEmailInputSchema>;

export const GenerateEmailOutputSchema = z.object({
  subject: z.string().describe('The generated subject line for the email.'),
  body: z.string().describe('The generated body content for the email.'),
});
export type GenerateEmailOutput = z.infer<typeof GenerateEmailOutputSchema>;


const generateEmailPrompt = ai.definePrompt({
    name: 'generateEmailPrompt',
    input: {schema: GenerateEmailInputSchema},
    output: {schema: GenerateEmailOutputSchema},
    prompt: `You are an AI assistant named Genesis. Your task is to generate a professional and helpful email draft based on the user's prompt.

Use placeholders like {{FirstName}}, {{LastName}}, {{CompanyName}} where appropriate, based on the provided spreadsheet context.

Spreadsheet Context (first few rows):
{{{spreadsheetContext}}}

User's Prompt: "{{{prompt}}}"

Generate the email subject and body.`,
});


export async function generateEmail(input: GenerateEmailInput): Promise<GenerateEmailOutput> {
  const generateEmailFlow = ai.defineFlow(
    {
      name: 'generateEmailFlow',
      inputSchema: GenerateEmailInputSchema,
      outputSchema: GenerateEmailOutputSchema,
    },
    async (flowInput) => {
      const { output } = await generateEmailPrompt(flowInput);
      return output!;
    }
  );
  return generateEmailFlow(input);
}
