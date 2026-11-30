// server/src/validators/officerValidator.js
import { z } from 'zod';

export const officerDecisionSchema = z.object({
  decision: z.enum(['OFFICER_APPROVED', 'OFFICER_REJECTED'], {
    required_error: "Decision is required. Must be 'OFFICER_APPROVED' or 'OFFICER_REJECTED'",
  }),
  remarks: z
    .string({ required_error: 'Mandatory justification remarks are required for audit compliance.' })
    .min(5, 'Remarks must be at least 5 characters long')
    .max(500, 'Remarks cannot exceed 500 characters'),
  officerName: z.string().optional().default('Verification Officer (Duty Desk)'),
});
