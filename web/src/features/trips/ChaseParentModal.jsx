import { useEffect, useState } from 'react';
import {
  Button,
  FormField,
  FormGrid,
  Input,
  Modal,
  Select,
  Textarea,
  useFieldErrors,
  useToast,
} from '../../design-system';
import { useCommunications } from '../../lib/hooks/useCommunications';
import { useActiveTripId } from '../../lib/hooks/useSettings';
import { useAuth } from '../../lib/auth';
import { COMM_TYPE_LABEL, Enums } from '../../lib/schema';
import { Fmt } from '../../lib/format';
import { composeDoneMessage, composeLabel, composeLink, openComposeLink } from '../../lib/compose';

/**
 * Payment reminder for an enrolled pupil's guardian. Pre-fills a balance
 * reminder, records it in the history and opens the staff member's own email,
 * SMS or WhatsApp app with it filled in. The app itself sends nothing.
 */
export function ChaseParentModal({ open, onClose, target }) {
  const toast = useToast();
  const fe = useFieldErrors();
  const { activeTripId } = useActiveTripId();
  const { create } = useCommunications(activeTripId);
  const { user } = useAuth();

  const [type, setType] = useState('email');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!open || !target) return;
    const hasEmail = Boolean(target.guardianEmail);
    setType(hasEmail ? 'email' : 'sms');
    fe.reset();
    setSubject(`Outstanding balance — ${target.tripName}`);
    setBody(
      `Hi ${target.guardianName || 'there'},\n\n` +
        `This is a friendly reminder that ${target.pupilName} has an outstanding balance of ` +
        `${Fmt.moneyPlain(target.balance, target.currency)} for ${target.tripName}.\n\n` +
        `Please settle at your earliest convenience. Reply to this message if you have any questions.\n\n` +
        `Thank you.`,
    );
  }, [open, target]);

  if (!target) return null;

  const channelOk =
    type === 'letter' ||
    (type === 'email' && target.guardianEmail) ||
    (type !== 'email' && target.guardianPhone);

  const link = composeLink(type, {
    emails: [target.guardianEmail],
    phones: [target.guardianPhone],
    subject: subject.trim(),
    body: body.trim(),
  });

  async function send() {
    const ok = fe.check({
      subject: type === 'email' && !subject.trim() && 'Enter a subject for the email.',
      body: !body.trim() && 'Write the message.',
    });
    if (!ok) return;
    if (!channelOk) {
      toast.error(
        type === 'email'
          ? 'No email on file for this guardian'
          : 'No phone on file for this guardian',
      );
      return;
    }
    // Open the app first, inside the click, so the browser doesn't block it.
    openComposeLink(link);
    setSending(true);
    try {
      await create({
        tripId: activeTripId,
        type,
        subject: subject.trim(),
        body: body.trim(),
        recipientIds: [target.pupilId],
        recipients: [
          {
            kind: 'chase',
            pupilId: target.pupilId,
            name: target.guardianName,
            email: target.guardianEmail || null,
            phone: target.guardianPhone || null,
            re: target.pupilName,
            balance: target.balance,
          },
        ],
        recipientCount: 1,
        sentAt: new Date().toISOString(),
        sentBy: user?.name || user?.email || 'staff',
      });
      toast.success(composeDoneMessage(type, link));
      onClose();
    } catch (err) {
      toast.error(`Couldn’t save to history: ${err.message || 'unknown error'}`);
    } finally {
      setSending(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Payment reminder to ${target.guardianName || target.pupilName}`}
      subtitle={`${target.pupilName} · balance ${Fmt.moneyPlain(target.balance, target.currency)}`}
      size="md"
      footer={
        <>
          <span style={{ flex: 1 }} />
          <Button variant="light" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={send} disabled={sending}>
            {sending ? 'Saving…' : composeLabel(type, link)}
          </Button>
        </>
      }
    >
      <FormGrid columns={2}>
        <FormField label="Channel" required>
          <Select value={type} onChange={(e) => setType(e.target.value)}>
            {Enums.CommType.map((t) => (
              <option key={t} value={t}>
                {COMM_TYPE_LABEL[t] || t}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="To">
          <Input
            value={
              type === 'letter'
                ? target.guardianName || ''
                : type === 'email'
                ? target.guardianEmail || '(no email on file)'
                : target.guardianPhone || '(no phone on file)'
            }
            readOnly
          />
        </FormField>
        {type === 'email' ? (
          <FormField label="Subject" required fullWidth error={fe.errors.subject}>
            <Input value={subject} onChange={(e) => {
                    fe.clear('subject');
                    setSubject(e.target.value);
                  }} />
          </FormField>
        ) : null}
        <FormField label="Message" required fullWidth error={fe.errors.body}>
          <Textarea rows={8} value={body} onChange={(e) => {
                  fe.clear('body');
                  setBody(e.target.value);
                }} />
        </FormField>
      </FormGrid>
    </Modal>
  );
}
