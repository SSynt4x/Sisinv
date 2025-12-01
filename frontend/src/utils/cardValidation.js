// Validar número de tarjeta usando algoritmo de Luhn
export const validateCardNumber = (number) => {
  const cleaned = number.replace(/\s+/g, '');
  if (!/^\d+$/.test(cleaned)) return false;
  if (cleaned.length < 13 || cleaned.length > 19) return false;

  let sum = 0;
  let isEven = false;

  for (let i = cleaned.length - 1; i >= 0; i--) {
    let digit = parseInt(cleaned[i]);

    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    isEven = !isEven;
  }

  return sum % 10 === 0;
};

// Detectar tipo de tarjeta
export const detectCardType = (number) => {
  const cleaned = number.replace(/\s+/g, '');
  
  // Visa: empieza con 4
  if (/^4/.test(cleaned)) {
    return 'Visa';
  }
  
  // Mastercard: empieza con 51-55 o 2221-2720
  if (/^5[1-5]/.test(cleaned) || /^2(22[1-9]|2[3-9]\d|[3-6]\d{2}|7[01]\d|720)/.test(cleaned)) {
    return 'Mastercard';
  }
  
  return 'Desconocida';
};

// Formatear número de tarjeta
export const formatCardNumber = (value) => {
  const cleaned = value.replace(/\s+/g, '');
  const groups = cleaned.match(/.{1,4}/g);
  return groups ? groups.join(' ') : cleaned;
};

// Validar fecha de expiración
export const validateExpiryDate = (month, year) => {
  const now = new Date();
  const currentYear = now.getFullYear() % 100; // Últimos 2 dígitos
  const currentMonth = now.getMonth() + 1;

  const expMonth = parseInt(month);
  const expYear = parseInt(year);

  if (expMonth < 1 || expMonth > 12) return false;
  if (expYear < currentYear) return false;
  if (expYear === currentYear && expMonth < currentMonth) return false;

  return true;
};

// Validar CVC
export const validateCVC = (cvc, cardType) => {
  const cleaned = cvc.replace(/\s+/g, '');
  if (!/^\d+$/.test(cleaned)) return false;
  
  // American Express usa 4 dígitos, otros 3
  const expectedLength = cardType === 'American Express' ? 4 : 3;
  return cleaned.length === expectedLength;
};

// Formatear fecha de expiración
export const formatExpiryDate = (value) => {
  const cleaned = value.replace(/\D/g, '');
  if (cleaned.length >= 2) {
    return cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4);
  }
  return cleaned;
};

// Obtener últimos 4 dígitos
export const getLastFourDigits = (cardNumber) => {
  const cleaned = cardNumber.replace(/\s+/g, '');
  return cleaned.slice(-4);
};
