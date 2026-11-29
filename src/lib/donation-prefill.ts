import { useSyncExternalStore } from "react";

export interface DonationPrefill {
  summary: string;
  rawAmount: string;
  formattedAmount: string;
  subject: string;
  message: string;
}

const subscribeNoop = () => () => {};
const getClientSearch = () => window.location.search;
const getServerSearch = () => "";

/**
 * Hydration-safe hook that reads window.location.search on the client.
 */
export function useDonationPrefill(): DonationPrefill | null {
  const search = useSyncExternalStore(
    subscribeNoop,
    getClientSearch,
    getServerSearch
  );
  return search ? getDonationPrefillFromSearch(search) : null;
}

/**
 * Parses donation query parameters (set when redirecting from the Donation section)
 * into pre-filled contact form fields.
 */
export function getDonationPrefillFromSearch(search: string): DonationPrefill | null {
  const params = new URLSearchParams(search);
  if (params.get("intent") !== "donate") return null;

  const rawAmount = params.get("amount")?.replace(/[^\d]/g, "") || "";
  const formattedAmount =
    rawAmount && Number(rawAmount) > 0
      ? `₹${Number(rawAmount).toLocaleString("en-IN")}`
      : "";
  const frequency = params.get("frequency") === "monthly" ? "Monthly" : "One-Time";
  const tier = params.get("tier")?.trim() || "";

  const summary =
    [formattedAmount, frequency, tier].filter(Boolean).join(" • ") ||
    "Donation Inquiry";

  const subject = [
    "Donation Inquiry",
    formattedAmount ? `${formattedAmount} (${frequency})` : `(${frequency})`,
    tier || null,
  ]
    .filter(Boolean)
    .join(" — ");

  const message = [
    "Hello Arvishha Foundation Team,",
    "",
    `I would like to make a ${frequency.toLowerCase()} contribution${
      formattedAmount ? ` of ${formattedAmount}` : ""
    }${tier ? ` toward "${tier}"` : ""}.`,
    "",
    "Please share the verified payment / bank transfer details and receipt instructions so I can complete my contribution.",
  ].join("\n");

  return {
    summary,
    rawAmount,
    formattedAmount,
    subject,
    message,
  };
}
