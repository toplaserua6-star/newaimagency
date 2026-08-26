import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const leadSchema = z.object({
  name: z.string().trim().min(2).max(80),
  contact: z.string().trim().min(5).max(80),
  niche: z.string().trim().max(100).optional(),
  source: z.string().trim().max(200).optional(),
});

// Группа была преобразована в супергруппу, поэтому основной ID — с префиксом -100.
const CHAT_ID = "-1004373285241";
const LEGACY_CHAT_ID = "-5392774031";
const WEB3FORMS_KEY = "8bab22a8-3ed9-4cae-af76-e9cd4f3b9210";

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export const sendLead = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => leadSchema.parse(data))
  .handler(async ({ data }) => {
    let telegramSuccess = false;
    let telegramError: string | null = null;

    // Отправка в Telegram
    const token = process.env["TELEGRAM_BOT_TOKEN"];
    if (!token) {
      telegramError = "TELEGRAM_BOT_TOKEN is not configured in environment variables";
      console.warn(`[Lead] ${telegramError}`);
    } else {
      try {
        const lines = [
          "<b>Новая заявка с сайта PinAim.agency</b>",
          `Имя: ${escapeHtml(data.name)}`,
          `Контакт: ${escapeHtml(data.contact)}`,
          data.niche ? `Ниша: ${escapeHtml(data.niche)}` : null,
          data.source ? `Форма: ${escapeHtml(data.source)}` : null,
        ].filter(Boolean);

        const text = lines.join("\n");
        const send = async (chatId: string | number) => {
          const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" }),
          });
          const result = (await response.json()) as {
            ok?: boolean;
            description?: string;
            parameters?: { migrate_to_chat_id?: number };
          };
          return { status: response.status, result };
        };

        let { status, result } = await send(CHAT_ID);

        if (!result.ok) {
          const fallback = result.parameters?.migrate_to_chat_id ?? LEGACY_CHAT_ID;
          console.warn(`[Telegram] Retry with chat_id ${fallback}: ${result.description}`);
          ({ status, result } = await send(fallback));
        }

        if (result.ok) {
          telegramSuccess = true;
        } else {
          telegramError = `Telegram sendMessage failed [${status}]: ${result.description}`;
          console.error(`[Telegram] ${telegramError}`);
        }
      } catch (err: any) {
        telegramError = err?.message || String(err);
        console.error("[Telegram] Error sending message:", err);
      }
    }

    if (!telegramSuccess) {
      throw new Error(`Failed to send lead to Telegram: ${telegramError}`);
    }

    return { ok: true as const, telegramSuccess };
  });

// Web3Forms принимает заявки только с клиента (браузера) на бесплатном тарифе —
// серверные запросы блокируются с ошибкой "server IP address (Pro plan is required)".
// Поэтому письмо отправляется отдельно, напрямую из браузера пользователя.
export async function sendLeadEmail(data: {
  name: string;
  contact: string;
  niche?: string;
  source?: string;
}) {
  const response = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      access_key: WEB3FORMS_KEY,
      subject: "Новая заявка с сайта PinAim.agency",
      from_name: "PinAim.agency",
      name: data.name,
      contact: data.contact,
      niche: data.niche ?? "—",
      form: data.source ?? "—",
    }),
  });
  const result = (await response.json()) as { success?: boolean; message?: string };
  if (!result.success) {
    throw new Error(`Web3Forms failed: ${result.message}`);
  }
  return true;
}