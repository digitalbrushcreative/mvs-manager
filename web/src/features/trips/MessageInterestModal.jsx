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
import { useInterests } from '../../lib/hooks/useInterests';
import { useActiveTripId } from '../../lib/hooks/useSettings';
import { useAuth } from '../../lib/auth';
import { COMM_TYPE_LABEL, Enums } from '../../lib/schema';
import { composeDoneMessage, composeLabel, composeLink, openComposeLink } from '../../lib/compose';

/**
 * Compose a one-off message to an interested parent (a prospect, not yet
 * enrolled). Records the message in the history, moves the interest from
 * `new` to `contacted`, and opens the staff member's own email, SMS or
 * WhatsApp app with the message filled in. The app itself sends nothing.
 */
export function MessageInterestModal({ open, onClose, interest }) {
  const toast = useToast();
  const fe = useFieldErrors();
  const { activeTripId } = useActiveTripId();
  const { create } = useCommunications(activeTripId);
  const { update: updateInterest } = useInterests(activeTripId);
  const { user } = useAuth();

  const [type, setType] = useState('email');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!open || !interest) return;
    const hasEmail = Boolean(interest.parentEmail);
    setType(hasEmail ? 'email' : 'sms');
    fe.reset();
    setSubject('');
    setBody('');
  }, [open, interest]);

  if (!interest) return null;

  const channelOk =
    type === 'letter' ||
    (type === 'email' && interest.parentEmail) ||
    (type !== 'email' && interest.parentPhone);

  const link = composeLink(type, {
    emails: [interest.parentEmail],
    phones: [interest.parentPhone],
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
          ? 'No email address on file for this parent'
          : 'No phone number on file for this parent',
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
        recipientIds: [],
        recipients: [
          {
            kind: 'interest',
            interestId: interest.id,
            name: interest.parentName,
            email: interest.parentEmail || null,
            phone: interest.parentPhone || null,
            re: interest.pupilName,
          },
        ],
        recipientCount: 1,
        sentAt: new Date().toISOString(),
        sentBy: user?.name || user?.email || 'staff',
      });
      if (interest.status === 'new') {
        try {
          await updateInterest(interest.id, { status: 'contacted' });
        } catch {
          /* non-fatal: the message is recorded either way */
        }
      }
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
      title={`Message ${interest.parentName}`}
      subtitle={`Re: ${interest.pupilName}${interest.pupilGrade ? ` · Grade ${interest.pupilGrade}` : ''}`}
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
                ? interest.parentName || ''
                : type === 'email'
                ? interest.parentEmail || '(no email on file)'
                : interest.parentPhone || '(no phone on file)'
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
          <Textarea
            rows={6}
            value={body}
            onChange={(e) => {
                  fe.clear('body');
                  setBody(e.target.value);
                }}
            placeholder={`Hi ${interest.parentName}, thanks for your interest in this trip…`}
          />
        </FormField>
      </FormGrid>
    </Modal>
  );
}
