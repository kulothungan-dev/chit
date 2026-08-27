/**
 * AGS Thangamaligai — Centralized Validation Utilities
 *
 * Pure validation functions used across all forms, signup, login,
 * KYC, and profile editing screens.
 */

export function validateRequired(val: string, label: string = 'Field'): string | null {
  if (!val || !val.trim()) {
    return `${label} is required`;
  }
  return null;
}

export function validatePhone(phone: string): string | null {
  const digits = phone.replace(/\D/g, '');
  if (!digits) {
    return 'Mobile number is required';
  }
  if (digits.length !== 10 || !/^[6-9]\d{9}$/.test(digits)) {
    return 'Enter a valid 10-digit Indian phone number';
  }
  return null;
}

export function validateEmail(email: string): string | null {
  if (!email || !email.trim()) {
    return 'Email address is required';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return 'Enter a valid email address';
  }
  return null;
}

export function validatePan(pan: string): string | null {
  if (!pan || !pan.trim()) {
    return 'PAN Card Number is required';
  }
  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  if (!panRegex.test(pan.toUpperCase().trim())) {
    return 'Enter a valid 10-character PAN number (e.g. ABCDE1234F)';
  }
  return null;
}

export function validateAadhaar(aadhaar: string): string | null {
  const digits = aadhaar.replace(/\D/g, '');
  if (!digits) {
    return 'Aadhaar Card Number is required';
  }
  if (digits.length !== 12) {
    return 'Enter a valid 12-digit Aadhaar Card number';
  }
  return null;
}

export function validatePincode(pincode: string): string | null {
  const digits = pincode.replace(/\D/g, '');
  if (!digits) {
    return 'Pincode is required';
  }
  if (digits.length !== 6) {
    return 'Enter a valid 6-digit pincode';
  }
  return null;
}

export function validateMpin(mpin: string): string | null {
  const digits = mpin.replace(/\D/g, '');
  if (!digits) {
    return 'Security MPIN is required';
  }
  if (digits.length !== 4) {
    return 'MPIN must be a 4-digit number';
  }
  return null;
}

export function validateMpinMatch(mpin: string, confirmMpin: string): string | null {
  if (confirmMpin.length < 4) {
    return 'Please confirm your 4-digit MPIN';
  }
  if (mpin !== confirmMpin) {
    return 'Security MPINs do not match';
  }
  return null;
}
