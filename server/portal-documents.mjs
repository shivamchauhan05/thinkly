const field = (key, label, options = {}) => ({ key, label, ...options });
const required = { required: true };
const date = { type: "date" };
const requiredDate = { ...date, required: true };
const today = () => new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
}).format(new Date());

const contact = [
  field("company", "Organization", { ...required, initial: "Thinklyedu" }),
  field("companyPhone", "Organization phone", { initial: "+91 98185 09083" }),
  field("companyEmail", "Organization email", { type: "email", initial: "supportthinkly.co@gmail.com" }),
  field("website", "Website", { initial: "www.thinklyedu.com" }),
];

const signatory = [
  field("signatory", "Signatory name", required),
  field("signatoryTitle", "Designation", { initial: "Human Resources" }),
];

const amount = { type: "number", initial: "0", max: 100000000 };
const paymentFields = [
  field("currency", "Currency", { choices: { INR: "Indian Rupee (INR)", USD: "US Dollar (USD)" }, initial: "INR" }),
  field("issuedOn", "Date", { ...requiredDate, initial: today }),
  field("name", "Student name", required),
  field("phone", "Student phone"),
  field("email", "Student email", { type: "email" }),
  field("college", "College / University"),
  field("description", "Description", { ...required, initial: "Internship Program Fee" }),
  field("domain", "Domain"),
  field("duration", "Duration"),
  field("amount", "Amount", { ...amount, required: true, initial: "" }),
  field("discount", "Discount", amount),
  field("tax", "GST / Tax %", { ...amount, max: 100 }),
  field("previous", "Previously paid", amount),
  field("paymentType", "Payment", {
    choices: { custom: "Enter amount", full: "Full balance", half: "Up to 50% of total" },
    initial: "custom",
  }),
  field("paidNow", "Amount paid now", amount),
  field("dueDate", "Balance due date", date),
  field("mode", "Payment mode", {
    choices: Object.fromEntries(["UPI", "Cash", "Bank Transfer", "Debit / Credit Card", "Net Banking", "Cheque"].map((mode) => [mode, mode])),
  }),
  field("transaction", "Transaction / UTR ID"),
  field("notes", "Notes / Terms", { type: "textarea", maxLength: 300 }),
  ...contact,
];

export const DOCUMENT_TYPES = {
  offer: {
    label: "Offer letter",
    fields: [
      field("name", "Candidate name", required),
      field("address", "Candidate address", { type: "textarea", maxLength: 220 }),
      field("domain", "Position / designation", required),
      field("issuedOn", "Letter date", { ...requiredDate, initial: today }),
      field("startDate", "Start date", requiredDate),
      field("manager", "Reporting manager", required),
      field("employment", "Employment type", { ...required, initial: "Internship" }),
      field("workStart", "Work hours start", { ...required, initial: "08:00 AM" }),
      field("workEnd", "Work hours end", { ...required, initial: "04:00 PM" }),
      field("deadline", "Acceptance deadline", requiredDate),
      ...signatory,
      ...contact,
    ],
  },
  certificate: {
    label: "Internship certificate",
    fields: [
      field("name", "Full name", required),
      field("domain", "Domain / role", required),
      field("duration", "Duration"),
      field("startDate", "Start date", requiredDate),
      field("endDate", "End date", requiredDate),
      field("issuedOn", "Issue date", { ...requiredDate, initial: today }),
      field("skills", "Skills demonstrated (comma separated)", { maxLength: 200 }),
      field("body", "Certificate text", {
        type: "textarea", required: true, maxLength: 450,
        initial: "For successfully completing the [DOMAIN] Internship at [ORG] from [START] to [END]. Your dedication, hard work, and commitment to excellence have made a real difference. We appreciate your growth and wish you the very best ahead.",
      }),
      ...signatory,
      ...contact,
    ],
  },
  invoice: { label: "Invoice", fields: paymentFields },
  receipt: { label: "Payment receipt", fields: [
    ...paymentFields.map((item) => item.key === "notes"
      ? { ...item, initial: "This is a computer-generated receipt. Fees once paid are non-refundable and non-transferable." }
      : item),
  ] },
};

export function documentType(type) {
  return Object.hasOwn(DOCUMENT_TYPES, type) ? DOCUMENT_TYPES[type] : null;
}

export function newDocumentFields(type) {
  return Object.fromEntries(documentType(type).fields.map(({ key, initial }) => [
    key, typeof initial === "function" ? initial() : initial ?? "",
  ]));
}

export function paymentTotals(fields) {
  const cents = (value) => Math.max(0, Math.round((Number(value) || 0) * 100));
  const amount = cents(fields.amount);
  const discount = Math.min(amount, cents(fields.discount));
  const taxable = amount - discount;
  const tax = Math.round(taxable * (Number(fields.tax) || 0) / 100);
  const total = taxable + tax;
  const previous = Math.min(total, cents(fields.previous));
  const payable = total - previous;
  let paid = Math.min(payable, cents(fields.paidNow));
  if (fields.paymentType === "full") paid = payable;
  if (fields.paymentType === "half") paid = Math.min(payable, Math.max(0, Math.round(total / 2) - previous));
  const balance = payable - paid;
  const status = balance === 0 ? "PAID" : previous + paid > 0 ? "PARTIAL" : "PENDING";
  return { amount, discount, tax, total, previous, paid, balance, status };
}
