import fs from "fs";
import path from "path";
import { BRAND, formatINR } from "./catalog";
import { OrderRecord } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const ALERTS_FILE = path.join(DATA_DIR, "owner-alerts.json");

export interface OwnerAlertLog {
  id: string;
  orderId: string;
  timestamp: string;
  channelsAttempted: string[];
  summary: string;
}

function appendAlertLog(entry: OwnerAlertLog) {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    const existing: OwnerAlertLog[] = fs.existsSync(ALERTS_FILE)
      ? JSON.parse(fs.readFileSync(ALERTS_FILE, "utf-8"))
      : [];
    fs.writeFileSync(
      ALERTS_FILE,
      JSON.stringify([entry, ...existing.slice(0, 99)], null, 2),
      "utf-8"
    );
  } catch {
    // ignore read-only FS in serverless environments
  }
}

export async function sendOwnerOrderAlert(
  order: OrderRecord
): Promise<OwnerAlertLog> {
  const channels: string[] = ["server_log"];
  const itemSummary = order.items
    .map((i) => `${i.name} (${i.size}) x${i.quantity}`)
    .join(", ");

  const summary = [
    `NEW AAROHA ORDER: ${order.id}`,
    `Amount: ${formatINR(order.total)} | Method: ${order.paymentMethod.toUpperCase()} (${order.paymentStatus})`,
    `Payment Ref: ${order.paymentReference}`,
    `Customer: ${order.shippingAddress.fullName} (+91 ${order.shippingAddress.phone})`,
    `Location: ${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pincode}`,
    `Items: ${itemSummary}`,
  ].join("\n");

  // 1. Always log clearly on the server console
  console.log("\n================ OWNER PAYMENT ALERT ================\n" + summary + "\n=====================================================\n");

  // 2. Optional Webhook Alert (WhatsApp API / Make.com / Zapier / n8n / Slack / Discord)
  const webhookUrl = process.env.OWNER_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "order.created",
          text: summary, // Slack/Discord compatible
          content: summary, // Discord compatible
          order,
        }),
      });
      channels.push("webhook");
    } catch (err) {
      console.error("Owner webhook alert failed:", err);
    }
  }

  // 3. Optional Resend Email Alert to Owner
  const resendKey = process.env.RESEND_API_KEY;
  const ownerEmail = process.env.OWNER_ALERT_EMAIL || BRAND.email;
  if (resendKey && ownerEmail) {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendKey}`,
        },
        body: JSON.stringify({
          from: "Aaroha Orders <orders@aarohakids.in>",
          to: [ownerEmail],
          subject: `New Order ${order.id} — ${formatINR(order.total)} (${order.paymentMethod.toUpperCase()})`,
          text: summary,
        }),
      });
      channels.push("email");
    } catch (err) {
      console.error("Owner email alert failed:", err);
    }
  }

  const entry: OwnerAlertLog = {
    id: `ALT-${Date.now().toString().slice(-7)}`,
    orderId: order.id,
    timestamp: new Date().toISOString(),
    channelsAttempted: channels,
    summary,
  };

  appendAlertLog(entry);
  return entry;
}
