
'use server';

/**
 * @fileOverview An AI agent that analyzes spreadsheet data to provide an overview and suggest actions.
 *
 * - analyzeSpreadsheet - A function that handles the spreadsheet analysis process.
 * - AnalyzeSpreadsheetInput - The input type for the analyzeSpreadsheet function.
 * - AnalyzeSpreadsheetOutput - The return type for the analyzeSpreadsheet function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeSpreadsheetInputSchema = z.object({
  sheetData: z
    .string()
    .describe(
      'A JSON string representation of the spreadsheet data. The keys are in "row:col" format.'
    ),
});
export type AnalyzeSpreadsheetInput = z.infer<
  typeof AnalyzeSpreadsheetInputSchema
>;

const AnalyzeSpreadsheetOutputSchema = z.object({
  overview: z
    .string()
    .describe('A brief, insightful overview of the spreadsheet content.'),
  suggestedActions: z
    .array(z.string())
    .describe(
      'A list of suggested actions or commands the user can take based on the data.'
    ),
});
export type AnalyzeSpreadsheetOutput = z.infer<
  typeof AnalyzeSpreadsheetOutputSchema
>;

export async function analyzeSpreadsheet(
  input: AnalyzeSpreadsheetInput
): Promise<AnalyzeSpreadsheetOutput> {
  const analyzeSpreadsheetFlow = ai.defineFlow(
    {
      name: 'analyzeSpreadsheetFlow',
      inputSchema: AnalyzeSpreadsheetInputSchema,
      outputSchema: AnalyzeSpreadsheetOutputSchema,
    },
    async input => {
      const prompt = ai.definePrompt({
        name: 'analyzeSpreadsheetPrompt',
        input: {schema: AnalyzeSpreadsheetInputSchema},
        output: {schema: AnalyzeSpreadsheetOutputSchema},
        prompt: `You are Genesis, an AI assistant integrated into a spreadsheet application.

Your task is to analyze the provided spreadsheet data and generate a helpful starting message for the user.

The message should contain two parts:
1.  **Overview:** A brief, one or two-sentence summary of what the data seems to be about. For example, "This sheet appears to contain contact and sales lead information."
2.  **Suggested Actions:** A list of 3-5 actionable commands the user could give you. These should be relevant to the data. Examples include "Create a chart of sales by stage", "Draft an email to all leads", or "Calculate the total deal value".

Here is the spreadsheet data, in JSON format:
{{{sheetData}}}

Please provide your analysis.`,
      });

      const {output} = await prompt(input);
      return output!;
    }
  );

  return analyzeSpreadsheetFlow(input);
}
