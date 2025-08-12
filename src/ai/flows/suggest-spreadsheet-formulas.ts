'use server';

/**
 * @fileOverview An AI agent that suggests spreadsheet formulas or scripts based on a description of what the user is trying to accomplish.
 *
 * - suggestSpreadsheetFormulas - A function that handles the process of suggesting spreadsheet formulas or scripts.
 * - SuggestSpreadsheetFormulasInput - The input type for the suggestSpreadsheetFormulas function.
 * - SuggestSpreadsheetFormulasOutput - The return type for the suggestSpreadsheetFormulas function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestSpreadsheetFormulasInputSchema = z.object({
  description: z.string().describe('A description of what the user is trying to accomplish with their data (e.g., \"calculate the average order value for the last month\").'),
});
export type SuggestSpreadsheetFormulasInput = z.infer<typeof SuggestSpreadsheetFormulasInputSchema>;

const SuggestSpreadsheetFormulasOutputSchema = z.object({
  formula: z.string().describe('The suggested spreadsheet formula or script that accomplishes the user\'s goal.'),
  explanation: z.string().describe('A brief explanation of how the suggested formula or script works.'),
});
export type SuggestSpreadsheetFormulasOutput = z.infer<typeof SuggestSpreadsheetFormulasOutputSchema>;

export async function suggestSpreadsheetFormulas(input: SuggestSpreadsheetFormulasInput): Promise<SuggestSpreadsheetFormulasOutput> {
  return suggestSpreadsheetFormulasFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestSpreadsheetFormulasPrompt',
  input: {schema: SuggestSpreadsheetFormulasInputSchema},
  output: {schema: SuggestSpreadsheetFormulasOutputSchema},
  prompt: `You are an expert spreadsheet formula generator. You are given a description of what the user is trying to accomplish with their data, and you generate a spreadsheet formula or script that accomplishes the user\'s goal. You also provide a brief explanation of how the suggested formula or script works.

Description: {{{description}}}

Formula:`, // Keep this prompt simple; the goal is for the LLM to simply emit the formula.
});

const suggestSpreadsheetFormulasFlow = ai.defineFlow(
  {
    name: 'suggestSpreadsheetFormulasFlow',
    inputSchema: SuggestSpreadsheetFormulasInputSchema,
    outputSchema: SuggestSpreadsheetFormulasOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
