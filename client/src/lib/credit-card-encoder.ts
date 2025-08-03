import { CreditCardData, EncodedCardData } from "@shared/schema";

/**
 * Encodes credit card data into magnetic stripe track formats
 */
export function encodeCreditCardData(cardData: CreditCardData): EncodedCardData {
  const result: EncodedCardData = {};

  // Track 1 (IATA Format) - %B<PAN>^<Name>^<Expiry><Service Code><Discretionary Data>?
  if (cardData.cardNumber && cardData.holderName && cardData.expiryMonth && cardData.expiryYear) {
    const formattedName = formatName(cardData.holderName);
    const expiry = cardData.expiryYear + cardData.expiryMonth;
    const serviceCode = cardData.serviceCode || "101";
    
    // Track 1 can have discretionary data - we'll use CVV if provided
    const discretionaryData = cardData.cvv || "";
    
    result.track1 = `B${cardData.cardNumber}^${formattedName}^${expiry}${serviceCode}${discretionaryData}`;
  }

  // Track 2 (ABA Format) - ;<PAN>=<Expiry><Service Code><Discretionary Data>?
  if (cardData.cardNumber && cardData.expiryMonth && cardData.expiryYear) {
    const expiry = cardData.expiryYear + cardData.expiryMonth;
    const serviceCode = cardData.serviceCode || "101";
    
    // Track 2 discretionary data is usually shorter, often PIN verification data
    const discretionaryData = "000"; // Standard padding
    
    result.track2 = `${cardData.cardNumber}=${expiry}${serviceCode}${discretionaryData}`;
  }

  // Track 3 (THRIFT Format) - ;<PAN>=<Additional Data>?
  if (cardData.cardNumber) {
    const pan = cardData.pan || cardData.cardNumber;
    
    // Track 3 often contains additional account information
    // We'll use a simplified format with the PAN
    result.track3 = `01${pan}=`;
  }

  return result;
}

/**
 * Formats cardholder name for magnetic stripe (uppercase, lastname/firstname)
 */
function formatName(name: string): string {
  const cleanName = name.trim().toUpperCase();
  
  // If name already contains slash, use as is
  if (cleanName.includes('/')) {
    return cleanName.substring(0, 26); // Max length for track 1
  }
  
  // Split into parts and format as LASTNAME/FIRSTNAME
  const parts = cleanName.split(/\s+/);
  if (parts.length >= 2) {
    const firstName = parts[0];
    const lastName = parts.slice(1).join(' ');
    return `${lastName}/${firstName}`.substring(0, 26);
  }
  
  // Single name case
  return cleanName.substring(0, 26);
}

/**
 * Validates Luhn checksum for card number
 */
export function validateCardNumber(cardNumber: string): boolean {
  const digits = cardNumber.replace(/\D/g, '');
  
  if (digits.length < 13 || digits.length > 19) {
    return false;
  }
  
  let sum = 0;
  let isEven = false;
  
  // Process digits from right to left
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits[i]);
    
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
}

/**
 * Identifies card brand based on card number
 */
export function getCardBrand(cardNumber: string): string {
  const digits = cardNumber.replace(/\D/g, '');
  
  if (/^4/.test(digits)) return 'Visa';
  if (/^5[1-5]/.test(digits)) return 'Mastercard';
  if (/^3[47]/.test(digits)) return 'American Express';
  if (/^6/.test(digits)) return 'Discover';
  if (/^30[0-5]|36|38/.test(digits)) return 'Diners Club';
  if (/^35/.test(digits)) return 'JCB';
  
  return 'Unknown';
}

/**
 * Formats card number with spaces for display
 */
export function formatCardNumber(cardNumber: string): string {
  const digits = cardNumber.replace(/\D/g, '');
  return digits.replace(/(.{4})/g, '$1 ').trim();
}