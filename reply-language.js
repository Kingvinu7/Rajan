const malayalamScript = /\p{Script=Malayalam}/u;
const manglish = /\b(?:aanallo|aano|aanu|alle|ariyamo|ariyilla|athentha|cheyyamo|cheyyane|cheyyanam|enthanu|enthaanu|enthokke|entha|enthinanu|enthina|eppozha|evide|evideya|ingane|innu|irangiyo|irangiyittundo|irangumo|kaalavastha|kittumo|kittiya|mazha|naale|nokkane|nokki|nokkanam|parayada|parayamo|parayu|paranjal|pattumo|thudangiyo|undo|venam|venda|vere)\b/i;
const malayalamRequested = /\b(?:in|reply in|answer in|use)\s+(?:proper\s+)?malayalam(?:\s+script)?\b/i;
const malayalamGuidance = 'Write in natural conversational Malayalam script (മലയാളം), like a Kerala friend in a Telegram group. Use short everyday phrases and keep film names, tickers, URLs and exact numbers as written. Avoid transliteration and stiff word-for-word translations.';

function prefersMalayalam(text) {
  return malayalamScript.test(text) || manglish.test(text) || malayalamRequested.test(text);
}

module.exports = { malayalamGuidance, malayalamScript, prefersMalayalam };
