export function normalizeMobile(value) {
  const raw = String(value || "").trim();
  if (!raw || !/^[+0-9()\s.-]+$/.test(raw)) return "";
  let digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return digits.length >= 10 && digits.length <= 15 ? digits : "";
}

export function isValidEmail(value) {
  return typeof value === "string" && value.length <= 254 && /^\S+@\S+\.\S+$/.test(value);
}
