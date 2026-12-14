const faqTitle = /^(?:faqs?|frequently asked questions)\s*[:.!]?$/i;
const questionPrefix = /^(?:q|question)\s*\d*\s*[:.)-]\s*/i;
const answerPrefix = /^(?:a|answer)\s*\d*\s*[:.)-]\s*/i;

function readFaqPairs(block) {
  const items = block?.items;
  if (block?.type !== "list" || !Array.isArray(items) || !items.length || items.length % 2) return null;

  const entries = [];
  for (let index = 0; index < items.length; index += 2) {
    if (typeof items[index] !== "string" || typeof items[index + 1] !== "string") return null;
    const rawQuestion = items[index].trim();
    const question = rawQuestion.replace(questionPrefix, "");
    const answer = items[index + 1].trim().replace(answerPrefix, "");
    if (!question || !answer || !(questionPrefix.test(rawQuestion) || /[?？]$/.test(question))) return null;
    entries.push({ question, answer });
  }
  return entries;
}

export function formatArticleContent(content = []) {
  const blocks = [];
  for (let index = 0; index < content.length; index++) {
    const block = content[index];
    if (block.type === "heading" && faqTitle.test(block.text?.trim())) {
      const entries = readFaqPairs(content[index + 1]);
      if (entries) {
        blocks.push({ type: "faq", text: block.text, entries });
        index++;
        continue;
      }
    }
    blocks.push(block);
  }
  return blocks;
}
