export const starters = Object.freeze({
  none: Object.freeze([]),
  basic: Object.freeze(['office-assistant', 'writing-assistant', 'sales-assistant', 'general-assistant']),
  office: Object.freeze(['office-assistant']),
  writing: Object.freeze(['writing-assistant']),
  sales: Object.freeze(['sales-assistant']),
  assistant: Object.freeze(['general-assistant']),
});

export function starterEmployees(starter) {
  if (!Object.hasOwn(starters, starter)) throw new Error('Choose starter: none, basic, office, writing, sales or assistant. Legacy development and video starters are no longer available; existing cards are retained.');
  return starters[starter];
}
