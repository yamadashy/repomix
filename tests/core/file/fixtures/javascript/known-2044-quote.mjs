const quote = /'/;
const help = 'https://example.org/help'; // fallback
export const clean = link => (link || help).replace(quote, '%27');
