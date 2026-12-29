export const normalizeText = (value) =>
    String(value ?? '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // strip accents
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  
  // Every typed word must match the start of a word in at least one field.
  export function searchItems(items, query, fields) {
    const terms = normalizeText(query).split(' ').filter(Boolean);
    if (!terms.length) return items;
    return items.filter((item) => {
      const words = normalizeText(fields.map((f) => item[f]).join(' ')).split(' ');
      return terms.every((term) => words.some((word) => word.startsWith(term)));
    });
  }