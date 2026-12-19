import { z } from "zod";
import { topics } from "@/content/portfolio";
export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please tell me your name.")
    .max(80, "That name is a little long — 80 characters at most."),
  email: z
    .string()
    .trim()
    .max(200, "That email is too long.")
    .pipe(z.email("That email address doesn't look right.")),
  topic: z.enum(topics, "Pick the closest fit."),
  message: z
    .string()
    .trim()
    .min(20, "A little more detail helps — at least 20 characters.")
    .max(2000, "Please keep it under 2,000 characters."),
});
export function validateContact(input) {
  const result = contactSchema.safeParse(input);
  if (result.success) return { ok: true, values: result.data };
  const errors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (typeof field === "string" && !(field in errors)) {
      errors[field] = issue.message;
    }
  }
  return { ok: false, errors };
}
export function buildMailto(to, values) {
  const subject = `${values.topic} enquiry from ${values.name}`;
  const body = `${values.message}\n\n— ${values.name}\n${values.email}`;
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
