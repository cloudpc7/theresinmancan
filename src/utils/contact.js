import { EMAIL } from '../constants/contact.js';

// Email apps need both characters to start a new line.
const NEW_LINE = '\r\n';

// A mailto: link for an email to the maker. lines: the text it starts with.
const getEmailLink = (subject, lines = []) =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}${lines.length ? `&body=${encodeURIComponent(lines.join(NEW_LINE))}` : ''}`;

// An email about a piece for one of the collections.
export const getAskLink = (collection) => getEmailLink(`A piece for ${collection}`);

// An email that asks to add this address to the email list.
export const getJoinListLink = (address) => getEmailLink('Join the email list', [`Please add ${address} to the email list.`]);

// An email that asks for a piece made to order, with questions to answer. what: "pyramid", "sphere"...
export const getCustomLink = (what) =>
  getEmailLink(`A custom ${what}`, [
    `I would like a custom ${what}.`,
    '',
    'What should be inside:',
    'Colors:',
    'Size:',
    'With a light (yes or no):',
    'Needed by:',
    '',
  ]);

// An email that asks about shipping, or anything else about a piece, with questions to answer.
// pieces: the names to fill in, for someone who already chose them.
export const getShippingLink = (pieces = []) =>
  getEmailLink('A question about shipping', [`Piece: ${pieces.join(', ')}`.trimEnd(), 'Where it should go:', 'My question:', '']);

// An email that orders these pieces, for when checkout isn't working.
export const getOrderLink = (pieces) =>
  getEmailLink('An order', ['I would like to order:', ...pieces, '', 'Where it should go:', '']);

export const getOrderQuestionLink = (orderId) => getEmailLink(`A question about order #${orderId}`);
