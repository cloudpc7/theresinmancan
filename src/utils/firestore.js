// Firestore puts the type around every value, such as { stringValue: 'Red Fox' } or { integerValue: '120' }.
const fromValue = (value) => {
  const [[type, content]] = Object.entries(value);
  if (type === 'arrayValue') return (content.values ?? []).map(fromValue);
  return type === 'integerValue' ? Number(content) : content;
};

// Turns a document into a plain object. Its id is the last part of its name.
export const fromDocument = ({ name, fields = {} }) => ({
  id: name.split('/').at(-1),
  ...Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, fromValue(value)])),
});
