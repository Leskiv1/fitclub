import { useState } from 'react';
import { Alert, DatePicker, Flex, Modal, Typography } from 'antd';
import { clubTime, dayjs, ISO_DATE } from '../../utils/dates';
import { getErrorMessage } from '../../utils/errors';

const { Text } = Typography;

// Same as max_freeze_days of the freezable factories on the server (monthly, half-yearly, yearly);
// used only to limit the calendar — the server checks the limit itself
const MAX_FREEZE_DAYS = 30;

// Freeze a membership until a chosen day. The client's bookings in that period are shown in advance:
// the server cancels them, so places and trainers' individual slots go back to other clients
export default function FreezeModal({ membership, bookings, onFreeze, onClose }) {
  const today = dayjs().startOf('day');
  const remaining = Math.max(0, MAX_FREEZE_DAYS - membership.frozen_days);
  const lastAllowed = today.add(remaining - 1, 'day');
  const [until, setUntil] = useState(() => today.add(Math.min(6, remaining - 1), 'day'));
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const affected = bookings.filter(
    (b) => clubTime(b.session.start_at).format(ISO_DATE) <= until.format(ISO_DATE),
  );

  const submit = async () => {
    setSaving(true);
    setError(null);
    try {
      await onFreeze(membership, until.format(ISO_DATE), affected.length);
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      title={`Заморозити «${membership.tariff.name}»`}
      okText="Заморозити"
      cancelText="Скасувати"
      confirmLoading={saving}
      okButtonProps={{ disabled: remaining <= 0 }}
      onOk={submit}
      onCancel={onClose}
    >
      <Flex vertical gap={12}>
        <Text type="secondary">
          Використано {membership.frozen_days} з {MAX_FREEZE_DAYS} днів заморозки. Після останнього
          дня абонемент розмерзне сам, а термін дії подовжиться на заморожені дні.
        </Text>
        <div>
          <Text>Заморожений по (включно)</Text>
          <DatePicker
            value={until}
            onChange={(d) => d && setUntil(d)}
            allowClear={false}
            showNow={false}
            format="DD.MM.YYYY"
            disabledDate={(d) => d.isBefore(today, 'day') || d.isAfter(lastAllowed, 'day')}
            style={{ width: '100%', marginTop: 4 }}
          />
        </div>
        {affected.length > 0 ? (
          <Alert
            type="warning"
            showIcon
            title={`Буде скасовано записів: ${affected.length}`}
            description={affected
              .map((b) => {
                const start = clubTime(b.session.start_at);
                return `${b.session.title ?? 'Індивідуальне заняття'}, ${start.format('D MMMM, HH:mm')}`;
              })
              .join('; ')}
          />
        ) : (
          <Text type="secondary">Записів на заняття в цей період немає.</Text>
        )}
        {error && <Alert type="error" showIcon title={error} />}
      </Flex>
    </Modal>
  );
}
