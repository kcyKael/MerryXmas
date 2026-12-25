/**
 * Namamasko Po! — Central Configuration
 * =====================================
 * This is the only file you need to edit to personalize your page.
 *
 * Tips:
 * - Replace the placeholder QR images in /qr/ with your real PNG/JPG/SVG QR codes,
 *   then update `qrImage` below if the file extension changes (e.g. ./qr/gcash.png).
 * - E-wallets (GCash & Maya) stay strictly QR-only so your mobile number stays private.
 * - For banks (BPI, MariBank, GoTyme), leave `accountNumber: ''` to hide the Copy # button,
 *   or fill in your account number if you want people to be able to copy it.
 * - Only `lastDigits` (or `maskedLabel`) is ever displayed visually on the card.
 */

export const SITE_CONFIG = {
  // Shown in the greeting & modal header. Replace with your name or nickname.
  displayName: 'Kael',

  // Opening card headline & subtitle
  headline: 'Namamasko po!',
  greeting:
    'Maligayang Pasko, mga kaibigan, Ninong, Ninang, at kapamilya! Pick your favorite bank card below—tap to zoom, save the QR, and let the Christmas cheer roll in.',

  // Compact line shown above the fanned deck after opening
  deckPrompt: 'Pumili ng card sa baba — lahat ng blessing ay welcome!',

  // Opening gate button labels
  gateButtonLabel: 'Buksan ang Cards',
  gateSilentLabel: 'Open without sound',

  // Footer holiday message
  footerNote: 'Maligayang Pasko at Manigong Bagong Taon!',
  footerSubnote: 'Tap the parol or night sky for a little Christmas magic.',

  // Playful Taglish quips cycled when someone taps the glowing parol
  parolMessages: [
    'Ninong, Ninang, nandito lang po ako!',
    'Kahapon pa ako nagpapalipad ng parol para sa’yo.',
    'Walang maliit o malaki—lahat ng blessing, malaking ngiti!',
    'Pasko na naman, may pa-QR na ang inaanak niyo.',
    'Cashless na ang pamamasko ngayong 2026!',
    'Salamat sa pagbisita! Dagdagan pa ang saya ng Pasko.'
  ]
};

/**
 * Exactly 5 cards arranged in a symmetrical playing-card fan.
 * Order here controls both the fan order and the pill buttons below.
 */
export const BANKS = [
  {
    id: 'gcash',
    name: 'GCash',
    shortLabel: 'GCash',
    type: 'ewallet', // Strictly QR-only (keeps mobile number private)
    typeLabel: 'E-Wallet',
    accent: '#007DFE',
    accentSoft: '#EBF4FF',
    inkOnAccent: '#FFFFFF',
    qrImage: './qr/gcash.jpg',
    accountName: 'Kyl Aldric V.',
    // Same mobile number as Maya (+63 *** *** 2371)
    lastDigits: '2371'
  },
  {
    id: 'bpi',
    name: 'BPI',
    shortLabel: 'BPI',
    type: 'bank',
    typeLabel: 'Bank',
    accent: '#B11116',
    accentSoft: '#FDF0F0',
    inkOnAccent: '#FFFFFF',
    qrImage: './qr/bpi.jpg',
    accountName: 'Kael (Kyl Aldric V.)',
    lastDigits: '292',
    // Optional — leave '' to hide Copy #, or fill in your real BPI account number
    accountNumber: ''
  },
  {
    id: 'maya',
    name: 'Maya',
    shortLabel: 'Maya',
    type: 'ewallet', // Strictly QR-only (keeps mobile number private)
    typeLabel: 'E-Wallet',
    accent: '#009E47',
    accentSoft: '#EAFBF1',
    inkOnAccent: '#FFFFFF',
    qrImage: './qr/maya.jpg',
    accountName: 'Kyl Aldric V.',
    lastDigits: '2371'
  },
  {
    id: 'maribank',
    name: 'MariBank',
    shortLabel: 'MariBank',
    type: 'bank',
    typeLabel: 'Bank',
    accent: '#E85D04',
    accentSoft: '#FFF3E8',
    inkOnAccent: '#FFFFFF',
    qrImage: './qr/maribank.jpg',
    accountName: 'Kyl Aldric V.',
    lastDigits: '1215',
    // Optional — leave '' to hide Copy #, or fill in your real MariBank account number
    accountNumber: ''
  },
  {
    id: 'gotyme',
    name: 'GoTyme',
    shortLabel: 'GoTyme',
    type: 'bank',
    typeLabel: 'Bank',
    accent: '#0097A7',
    accentSoft: '#E6F8FA',
    inkOnAccent: '#FFFFFF',
    qrImage: './qr/gotyme.jpg',
    accountName: 'Kyl Aldric V.',
    lastDigits: '5046',
    // Optional — leave '' to hide Copy #, or fill in your real GoTyme account number
    accountNumber: ''
  }
];
