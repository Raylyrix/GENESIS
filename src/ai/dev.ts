
import { config } from 'dotenv';
config();

import '@/ai/flows/generate-task-from-command.ts';
import '@/ai/flows/suggest-spreadsheet-formulas.ts';
import '@/ai/flows/analyze-spreadsheet.ts';
import '@/ai/flows/generate-email.ts';
import '@/ai/flows/enhance-email.ts';
