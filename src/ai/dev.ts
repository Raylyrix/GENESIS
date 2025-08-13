
import { config } from 'dotenv';
config();

import '@/ai/flows/generate-task-from-command.ts';
import '@/ai/flows/suggest-spreadsheet-formulas.ts';
import '@/ai/flows/analyze-spreadsheet.ts';
