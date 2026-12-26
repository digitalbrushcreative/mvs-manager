// This app has no email, SMS or WhatsApp delivery. Messages are recorded in the
// history, and staff send them from their own email, SMS or WhatsApp app. These
// helpers build the link that opens that app with the message filled in.

const enc = encodeURIComponent;

function digits(phone) {
  return String(phone || '').replace(/[^\d+]/g, '');
}

/**
 * Link that opens the staff member's own app with the message filled in, or
 * null when there is no such link (letters, or WhatsApp to more than one person).
 */
export function composeLink(type, { emails = [], phones = [], subject = '', body = '' }) {
  const to = (type === 'email' ? emails : phones).filter(Boolean);
  if (!to.length) return null;
  if (type === 'email') {
    const query = `subject=${enc(subject)}&body=${enc(body)}`;
    // One person goes in To; a group goes in Bcc so parents don't see each other's addresses.
    return to.length === 1
      ? `mailto:${to[0]}?${query}`
      : `mailto:?bcc=${to.map(enc).join(',')}&${query}`;
  }
  if (type === 'sms') {
    return `sms:${to.map(digits).join(',')}?body=${enc(body)}`;
  }
  if (type === 'whatsapp' && to.length === 1) {
    return `https://wa.me/${digits(to[0]).replace(/^\+/, '')}?text=${enc(body)}`;
  }
  return null;
}

const APP_NAME = { email: 'your email app', sms: 'your messages app', whatsapp: 'WhatsApp' };

/** Button label: says what will actually happen. */
export function composeLabel(type, link) {
  if (!link) return type === 'letter' ? 'Record letter' : 'Record message';
  return type === 'whatsapp' ? 'Record and open WhatsApp' : `Record and open ${APP_NAME[type]}`;
}

/** Toast after recording: says what happened and what is left to do. */
export function composeDoneMessage(type, link) {
  if (link) return `Saved to history. ${APP_NAME[type][0].toUpperCase()}${APP_NAME[type].slice(1)} is open with the message: send it from there.`;
  if (type === 'letter') return 'Saved to history. Print and send the letter yourself.';
  return 'Saved to history. Sending isn’t set up here, so send it yourself.';
}

/** Open the link. WhatsApp opens in a new tab; mail and SMS hand over to the app. */
export function openComposeLink(link) {
  if (!link) return;
  if (link.startsWith('https://')) window.open(link, '_blank', 'noopener');
  else window.location.href = link;
}
