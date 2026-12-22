import { validRecipient } from "../../server/offer.mjs";

export function parseOffers(sheet) {
  const headers = sheet[0]?.map(value => String(value ?? "").trim().toLowerCase()) || [];
  const columns = ["name", "email", "domain"];
  if (!headers.includes("name") || !headers.includes("email") ||
      columns.some(key => headers.indexOf(key) !== headers.lastIndexOf(key))) {
    throw Error("Use one Name and one Email column in row 1. Domain is optional.");
  }
  const rows = [];
  const seen = new Set();
  sheet.slice(1).forEach((cells, i) => {
    if (!cells.some(cell => String(cell ?? "").trim())) return;
    const [name, address, domain] = columns.map(key => String(cells[headers.indexOf(key)] ?? "").trim());
    const email = address.toLowerCase();
    const person = { name, email, domain };
    if (!validRecipient(person)) throw Error(`Check the name, email and domain in row ${i + 2}.`);
    if (seen.has(email)) throw Error(`Duplicate email in row ${i + 2}. Remove it and import again.`);
    seen.add(email);
    rows.push(person);
  });
  if (!rows.length || rows.length > 100) throw Error("Include 1 to 100 recipients per workbook.");
  return rows;
}
