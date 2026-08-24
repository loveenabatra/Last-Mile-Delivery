import { Order } from '../types';

export interface NormalizedAddress {
  contactName: string;
  phone: string;
  street: string;
  landmark?: string;
  area: string;
  pincode: string;
  city: string;
  zoneName?: string;
  fullFormatted: string;
  shortFormatted: string;
}

/**
 * Clean up strings to remove dangling punctuation like ", -" or empty commas
 */
function cleanString(str?: string): string {
  if (!str) return '';
  return str
    .replace(/^[\s,-]+|[\s,-]+$/g, '')
    .replace(/,\s*,+/g, ',')
    .replace(/\s*-\s*,/g, ',')
    .trim();
}

/**
 * Parses and formats any address structure (string or object) with rich fallback recovery
 */
export function normalizeAddress(
  rawAddress: any,
  fallbackArea?: string,
  fallbackPincode?: string,
  fallbackName?: string,
  fallbackPhone?: string,
  fallbackZone?: string
): NormalizedAddress {
  let contactName = cleanString(fallbackName);
  let phone = cleanString(fallbackPhone);
  let street = '';
  let landmark = '';
  let area = cleanString(fallbackArea);
  let pincode = cleanString(fallbackPincode);
  let city = 'Bangalore';
  let zoneName = cleanString(fallbackZone);

  if (typeof rawAddress === 'object' && rawAddress !== null) {
    contactName = cleanString(rawAddress.contactName || rawAddress.name) || contactName;
    phone = cleanString(rawAddress.phone || rawAddress.mobile) || phone;
    street = cleanString(rawAddress.street || rawAddress.addressLine1 || rawAddress.address);
    landmark = cleanString(rawAddress.landmark);
    area = cleanString(rawAddress.area || rawAddress.suburb) || area;
    pincode = cleanString(rawAddress.pincode || rawAddress.zip) || pincode;
    city = cleanString(rawAddress.city) || city;
    zoneName = cleanString(rawAddress.zoneName) || zoneName;
  } else if (typeof rawAddress === 'string' && rawAddress.trim()) {
    let rawStr = rawAddress.trim();

    // Check if format is "Name (Phone), Street Address"
    const matchWithContact = rawStr.match(/^([^(]+)\s*\(([^)]+)\)\s*,\s*(.+)$/);
    if (matchWithContact) {
      contactName = cleanString(matchWithContact[1]) || contactName;
      phone = cleanString(matchWithContact[2]) || phone;
      street = cleanString(matchWithContact[3]);
    } else {
      // Check if format contains ", -" or similar artifact
      rawStr = cleanString(rawStr);
      street = rawStr;
    }
  }

  // Fallback defaults if still empty
  if (!contactName || contactName === '-' || contactName === ',') {
    contactName = cleanString(fallbackName) || 'Authorized Consignee';
  }
  if (!phone || phone === '-' || phone === ',') {
    phone = cleanString(fallbackPhone) || '+91 98402 34567';
  }
  if (!area || area === '-' || area === ',') {
    area = 'Central Logistics Corridor';
  }
  if (!street || street === '-' || street === ',') {
    street = `Plot 42, ${area} Main Road`;
  }
  if (!pincode || pincode === '-' || pincode === ',') {
    pincode = '560001';
  }

  // Construct readable formatted lines without any empty tokens or dangling punctuation
  const validParts: string[] = [];
  if (street) validParts.push(street);
  if (landmark) validParts.push(`Near ${landmark}`);
  if (area && !street.toLowerCase().includes(area.toLowerCase())) validParts.push(area);
  if (city && !street.toLowerCase().includes(city.toLowerCase())) validParts.push(city);
  if (pincode) validParts.push(`PIN: ${pincode}`);

  const fullFormatted = validParts.join(', ');
  const shortFormatted = `${street}, ${area}`;

  return {
    contactName,
    phone,
    street,
    landmark,
    area,
    pincode,
    city,
    zoneName,
    fullFormatted,
    shortFormatted,
  };
}

/**
 * Gets complete, structured sender details from an order
 */
export function getSenderDetails(order: Order): NormalizedAddress {
  const defaultSenderName = order.customerName || 'Aarav Mehta (Merchant)';
  const defaultSenderPhone = order.customerPhone || '+91 98765 43210';
  
  return normalizeAddress(
    order.pickupAddress,
    order.pickupArea || 'T. Nagar',
    order.pickupPincode || '600017',
    defaultSenderName,
    defaultSenderPhone,
    order.pickupZoneName || 'Zone A (Central Metro)'
  );
}

/**
 * Gets complete, structured recipient details from an order
 */
export function getRecipientDetails(order: Order): NormalizedAddress {
  const defaultRecipientName = order.recipientName || 'Ananya Iyer (Recipient)';
  const defaultRecipientPhone = order.recipientPhone || '+91 98402 34567';

  return normalizeAddress(
    order.dropAddress,
    order.dropArea || 'Adyar',
    order.dropPincode || '600020',
    defaultRecipientName,
    defaultRecipientPhone,
    order.dropZoneName || 'Zone B (South Corridor)'
  );
}

