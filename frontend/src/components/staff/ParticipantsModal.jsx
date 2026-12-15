import { useCallback, useState } from 'react';
import { App, Modal, Switch, Table, Typography } from 'antd';
import { markAttendance } from '../../api/bookings';
import { fetchParticipants } from '../../api/sessions';
import useApi from '../../hooks/useApi';
import { clubTime, dayjs } from '../../utils/dates';
import { getErrorMessage } from '../../utils/errors';
import { BookingStatusTag } from '../StatusTag';

const { Text } = Typography;

function AttendanceSwitch({ participant, onChanged }) {
  const { message } = App.useApp();
  const [busy, setBusy] = useState(false);
  const toggle = async (attended) => {
    setBusy(true);
    try {
      await markAttendance(participant.booking_id, attended);
      onChanged();
    } catch (err) {
      message.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Switch
      size="small"
      checked={participant.status === 'attended'}
      disabled={participant.status === 'cancelled'}
      loading={busy}
      onChange={toggle}
      aria-label={`${participant.full_name} прийшов`}
    />
  );
}

// Who is booked for a session (staff or the trainer of that session).
// Once the session has started, the trainer marks who actually came.
export default function ParticipantsModal({ session, onClose }) {
  const load = useCallback(() => fetchParticipants(session.id), [session.id]);
  const { data, loading, reload } = useApi(load);
  const start = clubTime(session.start_at);
  const started = start.isBefore(dayjs());

  const columns = [
    { title: 'Клієнт', dataIndex: 'full_name' },
    { title: 'Телефон', dataIndex: 'phone', responsive: ['sm'] },
    { title: 'Статус', dataIndex: 'status', render: (s) => <BookingStatusTag status={s} /> },
  ];
  if (started) {
    columns.push({
      title: 'Прийшов',
      key: 'attended',
      align: 'center',
      render: (_, p) => <AttendanceSwitch participant={p} onChanged={reload} />,
    });
  }

  return (
    <Modal open title={session.title ?? 'Індивідуальне заняття'} onCancel={onClose} footer={null}>
      <Text type="secondary">
        {start.format('dddd, D MMMM')} · {start.format('HH:mm')}–
        {clubTime(session.end_at).format('HH:mm')} · {session.hall.name}
      </Text>
      {!started && (
        <Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
          Присутність можна позначити після початку заняття
        </Text>
      )}
      <Table
        rowKey="booking_id"
        size="small"
        style={{ marginTop: 16 }}
        loading={loading}
        dataSource={data ?? []}
        pagination={false}
        columns={columns}
        locale={{ emptyText: 'Ніхто не записаний' }}
      />
    </Modal>
  );
}
