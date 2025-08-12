// This file is machine-generated - do not edit!

'use server';

/**
 * @fileOverview An AI agent that translates natural language commands into executable tasks.
 *
 * - generateTaskFromCommand - A function that handles the translation process.
 * - GenerateTaskFromCommandInput - The input type for the generateTaskFromCommand function.
 * - GenerateTaskFromCommandOutput - The return type for the generateTaskFromCommand function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateTaskFromCommandInputSchema = z.object({
  command: z.string().describe('The natural language command to parse.'),
});
export type GenerateTaskFromCommandInput = z.infer<typeof GenerateTaskFromCommandInputSchema>;

const GenerateTaskFromCommandOutputSchema = z.object({
  tasks: z
    .array(z.string())
    .describe('A list of executable tasks generated from the command.'),
});
export type GenerateTaskFromCommandOutput = z.infer<typeof GenerateTaskFromCommandOutputSchema>;

export async function generateTaskFromCommand(input: GenerateTaskFromCommandInput): Promise<GenerateTaskFromCommandOutput> {
  return generateTaskFromCommandFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateTaskFromCommandPrompt',
  input: {schema: GenerateTaskFromCommandInputSchema},
  output: {schema: GenerateTaskFromCommandOutputSchema},
  prompt: `You are an AI Command Engine that translates natural language commands into a set of executable tasks within Cognito Canvas.

  The user will provide a command, and you will generate a JSON array of tasks that can be executed to fulfill the command. The tasks should be as specific as possible.

  Command: {{{command}}}
  Tasks:`, //Crucially, the prompt string MUST be formatted using Handlebars syntax.
});

const generateTaskFromCommandFlow = ai.defineFlow(
  {
    name: 'generateTaskFromCommandFlow',
    inputSchema: GenerateTaskFromCommandInputSchema,
    outputSchema: GenerateTaskFromCommandOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
