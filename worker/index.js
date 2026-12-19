// Cloudflare Worker -> handles POST /api/contact; everything else is served as static assets.
// Saves the message in D1 (binding: DB), then sends two emails through Gmail SMTP:
//   1. a notification to you, 2. a confirmation to the visitor.
// Secrets (Cloudflare dashboard): SMTP_USER, SMTP_PASS. Optional: OWNER_EMAIL.
import { WorkerMailer } from "worker-mailer";

const TOPICS = ["Website", "WordPress / plugin", "Automation", "Something else"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function validate(d) {
  const name = String(d?.name ?? "").trim();
  const email = String(d?.email ?? "").trim();
  const topic = String(d?.topic ?? "");
  const message = String(d?.message ?? "").trim();
  const errors = {};
  if (name.length < 2 || name.length > 80) errors.name = "Name must be 2-80 characters.";
  if (email.length > 200 || !EMAIL_RE.test(email)) errors.email = "Email address looks wrong.";
  if (!TOPICS.includes(topic)) errors.topic = "Pick a topic.";
  if (message.length < 20 || message.length > 2000) errors.message = "Message must be 20-2000 characters.";
  return Object.keys(errors).length ? { errors } : { values: { name, email, topic, message } };
}

async function handleContact(request, env) {
  let data;
  try {
    data = await request.json();
  } catch {
    return json({ ok: false, error: "Invalid request." }, 400);
  }

  // Honeypot: bots fill hidden fields. Pretend success, do nothing.
  if (data?.website) return json({ ok: true });

  const { values, errors } = validate(data);
  if (errors) return json({ ok: false, errors }, 422);

  // Simple abuse limit: max 5 messages per IP per hour (uses the D1 table).
  const ip = request.headers.get("CF-Connecting-IP") ?? "";
  if (ip) {
    const row = await env.DB.prepare(
      "SELECT COUNT(*) AS n FROM contact_messages WHERE ip = ? AND created_at > datetime('now','-1 hour')",
    )
      .bind(ip)
      .first();
    if ((row?.n ?? 0) >= 5) return json({ ok: false, error: "Too many messages. Try again later." }, 429);
  }

  // 1) Save first, so nothing is lost even if email fails.
  let id;
  try {
    const res = await env.DB.prepare(
      "INSERT INTO contact_messages (name, email, topic, message, ip, user_agent) VALUES (?, ?, ?, ?, ?, ?)",
    )
      .bind(values.name, values.email, values.topic, values.message, ip, request.headers.get("User-Agent") ?? "")
      .run();
    id = res.meta.last_row_id;
  } catch (e) {
    console.error("D1 insert failed", e);
    return json({ ok: false, error: "Could not save your message." }, 500);
  }

  // 2) Send emails through Gmail SMTP (port 465, implicit TLS).
  const owner = env.OWNER_EMAIL || env.SMTP_USER;
  const smtp = {
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    authType: "plain",
    credentials: { username: env.SMTP_USER, password: env.SMTP_PASS },
  };
  const from = { name: "Ankush Kumar", email: env.SMTP_USER };
  let ownerSent = 0;
  let confirmSent = 0;

  try {
    await WorkerMailer.send(smtp, {
      from,
      to: owner,
      reply: values.email,
      subject: `[Portfolio] ${values.topic} enquiry from ${values.name}`,
      text: `${values.message}\n\n— ${values.name} <${values.email}>`,
      html: `<p><b>${esc(values.name)}</b> &lt;${esc(values.email)}&gt; · ${esc(values.topic)}</p><p style="white-space:pre-wrap">${esc(values.message)}</p>`,
    });
    ownerSent = 1;
  } catch (e) {
    console.error("Owner email failed", e);
  }

  try {
    await WorkerMailer.send(smtp, {
      from,
      to: values.email,
      reply: owner,
      subject: "Thanks for getting in touch",
      text: `Hi ${values.name},\n\nThanks for your message about "${values.topic}". I've received it and will reply soon.\n\nYour message:\n${values.message}\n\n— Ankush`,
      html: `<p>Hi ${esc(values.name)},</p><p>Thanks for your message about <b>${esc(values.topic)}</b>. I've received it and will reply soon.</p><p style="white-space:pre-wrap;border-left:3px solid #ccc;padding-left:12px;color:#555">${esc(values.message)}</p><p>— Ankush</p>`,
    });
    confirmSent = 1;
  } catch (e) {
    console.error("Confirmation email failed", e);
  }

  await env.DB.prepare("UPDATE contact_messages SET owner_email_sent = ?, confirmation_sent = ? WHERE id = ?")
    .bind(ownerSent, confirmSent, id)
    .run()
    .catch(() => {});

  // Saved = success for the visitor, even if an email failed (you can see it in D1).
  return json({ ok: true, emailed: Boolean(confirmSent) });
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/contact") {
      if (request.method !== "POST") return json({ ok: false, error: "Method not allowed." }, 405);
      return handleContact(request, env);
    }
    // Anything else (only reachable if run_worker_first is widened): serve the built site.
    return env.ASSETS.fetch(request);
  },
};
