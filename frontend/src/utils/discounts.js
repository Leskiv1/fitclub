import { DISCOUNT_LABELS } from './format';

// One discount per purchase. Conditions are checked by the server (Strategy); here they are only explained
export const DISCOUNTS = [
  { value: 'none', label: 'Без знижки' },
  {
    value: 'student',
    label: DISCOUNT_LABELS.student,
    hint: 'Для студентів до 21 року. Потрібен номер студентського квитка.',
    reference: { placeholder: 'КВ12345678', label: 'Номер студентського квитка' },
  },
  {
    value: 'loyalty',
    label: DISCOUNT_LABELS.loyalty,
    hint: 'Для клієнтів, які оплатили 12 і більше абонементів.',
  },
  {
    value: 'promo',
    label: DISCOUNT_LABELS.promo,
    hint: 'Код з акції клубу.',
    reference: { placeholder: 'Код з акції', label: 'Промокод' },
  },
];

export const discountByValue = (value) => DISCOUNTS.find((d) => d.value === value);

// Same limit as StudentDiscount on the server; used only to grey the option out in advance
const STUDENT_MAX_AGE_EXCLUSIVE = 21;

// Why a discount cannot be chosen for this client (null — it can); the server checks it again
export function discountUnavailable(value, client) {
  if (value === 'student' && client && client.age >= STUDENT_MAX_AGE_EXCLUSIVE) {
    return `Лише до ${STUDENT_MAX_AGE_EXCLUSIVE} року — клієнту ${client.age}`;
  }
  return null;
}

// Request body part: null until a discount that needs a reference has one
export function buildDiscount(type, reference) {
  if (type === 'none') return null;
  if (!discountByValue(type).reference) return { type };
  return reference.trim() ? { type, reference: reference.trim() } : null;
}
