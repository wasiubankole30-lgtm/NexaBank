// The backend stores money as whole kobo
export const formatMoney = (kobo = 0) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(kobo / 100);

// "1500.50" -> 150050. Returns null if the input is not a valid amount
export const nairaToKobo = (input) => {
  const match = String(input).trim().match(/^(\d+)(?:\.(\d{1,2}))?$/);
  if (!match) return null;
  const kobo = Number(match[1]) * 100 + Number((match[2] || "").padEnd(2, "0"));
  return Number.isSafeInteger(kobo) && kobo > 0 ? kobo : null;
};
