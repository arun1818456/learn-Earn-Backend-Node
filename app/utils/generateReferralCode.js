export function generateReferralCode(name) {
  // remove extra spaces + get first word
  const firstName = (name || "").trim().split(" ")[0].toUpperCase();

  // take only first 8 characters of the name
  const prefix = firstName.slice(0, 8);

  // generate 4 digit random number
  const random = Math.floor(1000 + Math.random() * 9000);

  // combine and ensure max 12 characters
  const code = (prefix + random).slice(0, 12);

  return code;
}
