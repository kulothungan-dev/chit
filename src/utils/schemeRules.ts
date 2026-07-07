/**
 * AGS Thangamaligai — Utility: Scheme Rules & Config Resolver
 * 
 * Drives all dynamic payment UI behavior based on scheme rules and configurations.
 */

export interface SchemeRule {
  frequency: 'Daily' | 'Weekly' | 'Monthly' | 'Quarterly';
  dueDurationDays: number;
  amountInputBehavior: 'fixed' | 'editable';
  minAmount: number;
  maxAmount: number;
  benefitPercent: number;
  validationMessages: {
    minAmountError: string;
    maxAmountError: string;
    genericError?: string;
  };
  nextDueDate: string;
}

/**
 * Format Date to YYYY-MM-DD helper
 */
export function formatDateISO(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Formats a YYYY-MM-DD date string to a user-friendly display format (e.g. "12 July 2026")
 */
export function formatFriendlyDate(dateStr?: string): string {
  if (!dateStr) return 'N/A';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const day = String(d.getDate()).padStart(2, '0');
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];
    return `${day} ${months[d.getMonth()]} ${d.getFullYear()}`;
  } catch {
    return dateStr;
  }
}

/**
 * Calculates next due date based on current due date and frequency
 */
export function calculateNextDueDate(currentDueDateStr: string, frequency: 'Daily' | 'Weekly' | 'Monthly' | 'Quarterly'): string {
  const d = currentDueDateStr ? new Date(currentDueDateStr) : new Date();
  if (isNaN(d.getTime())) {
    // Return today + frequency duration
    const today = new Date();
    return calculateNextDueDate(formatDateISO(today), frequency);
  }

  switch (frequency) {
    case 'Daily':
      d.setDate(d.getDate() + 1);
      break;
    case 'Weekly':
      d.setDate(d.getDate() + 7);
      break;
    case 'Quarterly':
      d.setMonth(d.getMonth() + 3);
      break;
    case 'Monthly':
    default:
      d.setMonth(d.getMonth() + 1);
      break;
  }

  return formatDateISO(d);
}

/**
 * Resolves configuration and dynamic parameters for a scheme
 */
export function resolveSchemeRule(
  schemeName: string,
  schemeType: string,
  monthlyInstalment: number,
  currentDueDateStr?: string
): SchemeRule {
  const nameUpper = (schemeName || '').toUpperCase();
  const typeUpper = (schemeType || '').toUpperCase();

  // 1. Determine Frequency
  let frequency: 'Daily' | 'Weekly' | 'Monthly' | 'Quarterly' = 'Monthly';
  if (nameUpper.includes('DAILY')) {
    frequency = 'Daily';
  } else if (nameUpper.includes('WEEKLY')) {
    frequency = 'Weekly';
  } else if (nameUpper.includes('QUARTERLY')) {
    frequency = 'Quarterly';
  }

  // 2. Determine Due Duration
  let dueDurationDays = 30;
  if (frequency === 'Daily') dueDurationDays = 1;
  else if (frequency === 'Weekly') dueDurationDays = 7;
  else if (frequency === 'Quarterly') dueDurationDays = 90;

  // 3. Determine Amount Input Behavior (Flexible/Digi/Daily are editable, Fixed Term are fixed)
  let amountInputBehavior: 'fixed' | 'editable' = 'fixed';
  if (
    typeUpper === 'FLEXI_GOLD' ||
    nameUpper.includes('DIGI GOLD') ||
    nameUpper.includes('DIGI-GOLD') ||
    nameUpper.includes('DAILY')
  ) {
    amountInputBehavior = 'editable';
  }

  // 4. Determine Limits & Benefit Percent
  let minAmount = monthlyInstalment || 5000;
  let maxAmount = monthlyInstalment || 5000;
  let benefitPercent = 2; // Default 2% chit benefit

  if (amountInputBehavior === 'editable') {
    if (nameUpper.includes('DIGI GOLD') || nameUpper.includes('DIGI-GOLD')) {
      minAmount = 100;
      maxAmount = 200000; // PAN limit
      benefitPercent = 2.7; // Digi Gold gets 2.7% benefit
    } else if (nameUpper.includes('DAILY')) {
      minAmount = 100;
      maxAmount = 200000;
      benefitPercent = 0; // Daily savings has 0% wastage but no extra gold benefit
    } else {
      minAmount = 100;
      maxAmount = 100000;
      benefitPercent = 2;
    }
  } else {
    // Fixed amount behaviour
    if (nameUpper.includes('ONE TIME') || nameUpper.includes('ONE-TIME')) {
      minAmount = monthlyInstalment || 10000;
      maxAmount = monthlyInstalment || 10000;
      benefitPercent = 0; // One time investment has 0% wastage
    } else if (nameUpper.includes('GOLDEN SEED')) {
      minAmount = monthlyInstalment || 5000;
      maxAmount = monthlyInstalment || 5000;
      benefitPercent = 3.5; // Golden Seed gets 3.5% weight benefit
    } else if (nameUpper.includes('GOLDEN MONEY')) {
      minAmount = monthlyInstalment || 5000;
      maxAmount = monthlyInstalment || 5000;
      benefitPercent = 3.0; // Golden Money gets 3% benefit
    }
  }

  // 5. Calculate Next Due Date
  const dueDateInput = currentDueDateStr || formatDateISO(new Date());
  const nextDueDate = calculateNextDueDate(dueDateInput, frequency);

  // 6. Validation Messages
  const minAmountError = amountInputBehavior === 'editable'
    ? `Minimum payment amount is ₹${minAmount.toLocaleString('en-IN')}.`
    : `Instalment amount is fixed at ₹${minAmount.toLocaleString('en-IN')}.`;

  const maxAmountError = amountInputBehavior === 'editable'
    ? `Maximum payment limit is ₹${maxAmount.toLocaleString('en-IN')}.`
    : `Instalment amount is fixed at ₹${maxAmount.toLocaleString('en-IN')}.`;

  return {
    frequency,
    dueDurationDays,
    amountInputBehavior,
    minAmount,
    maxAmount,
    benefitPercent,
    validationMessages: {
      minAmountError,
      maxAmountError,
    },
    nextDueDate,
  };
}
