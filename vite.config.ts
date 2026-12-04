import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { Resend } from "resend";
import { defineConfig, loadEnv } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [
      react(),
      tailwindcss(),
      viteSingleFile(),
      {
        name: "resend-api-middleware",
        configureServer(server) {
          server.middlewares.use("/api/contact", async (req, res) => {
            if (req.method !== "POST") {
              res.statusCode = 405;
              res.end(JSON.stringify({ error: "Method not allowed" }));
              return;
            }

            let body = "";
            req.on("data", (chunk) => (body += chunk));
            req.on("end", async () => {
              try {
                const { name, email, message } = JSON.parse(body || "{}");
                const apiKey = env.RESEND_API_KEY || process.env.RESEND_API_KEY;

                if (!apiKey) {
                  console.log("[Dev Resend] (Simulation) Received contact note:", {
                    name,
                    email,
                    message,
                  });
                  res.setHeader("Content-Type", "application/json");
                  res.end(JSON.stringify({ ok: true, simulated: true }));
                  return;
                }

                const resend = new Resend(apiKey);
                const recipient =
                  env.CONTACT_RECIPIENT_EMAIL || "owner@yourdomain.com";

                await resend.emails.send({
                  from: "Contact Form <onboarding@resend.dev>",
                  to: [recipient],
                  replyTo: email,
                  subject: `New Contact Inquiry from ${name || "Visitor"}`,
                  html: `<p><strong>From:</strong> ${name} (${email})</p><p><strong>Message:</strong></p><p>${message}</p>`,
                });

                res.setHeader("Content-Type", "application/json");
                res.end(JSON.stringify({ ok: true }));
              } catch (err: unknown) {
                const errorMessage =
                  err instanceof Error ? err.message : "Failed to send email";
                res.statusCode = 500;
                res.end(JSON.stringify({ error: errorMessage }));
              }
            });
          });
        },
      },
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "src"),
      },
    },
  };
});