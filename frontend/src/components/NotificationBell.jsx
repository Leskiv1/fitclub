import { useCallback, useState } from 'react';
import { BellOutlined } from '@ant-design/icons';
import { Badge, Button, Empty, Flex, Popover, Tag, Typography } from 'antd';
import { fetchClientNotifications } from '../api/clients';
import useApi from '../hooks/useApi';
import { dayjs } from '../utils/dates';
import { CHANNEL_LABELS } from '../utils/format';

const { Text } = Typography;

// When this browser last opened the list — a per-viewer convenience, so localStorage is enough;
// without storage (private mode) every notification simply counts as unseen
const seenKey = (clientId) => `fitclub.notifications.seen.${clientId}`;

function readSeen(clientId) {
  try {
    return localStorage.getItem(seenKey(clientId));
  } catch {
    return null;
  }
}

function writeSeen(clientId, iso) {
  try {
    localStorage.setItem(seenKey(clientId), iso);
  } catch {
    // storage unavailable: the dot just stays until the next visit
  }
}

// Ф-6: notifications the daily job and purchases sent to the client (any channel)
export default function NotificationBell({ clientId }) {
  const load = useCallback(() => fetchClientNotifications(clientId, 10), [clientId]);
  const { data } = useApi(load);
  const items = data?.items ?? [];
  const [seenAt, setSeenAt] = useState(() => readSeen(clientId));
  // the dot means "something new since you last looked", not "something this week"
  const hasUnseen = items.some((n) => !seenAt || dayjs(n.created_at).isAfter(dayjs(seenAt)));

  const markSeen = (open) => {
    if (!open || !items.length) return;
    const now = dayjs().toISOString();
    writeSeen(clientId, now);
    setSeenAt(now);
  };

  const content = items.length ? (
    <Flex vertical gap={12} style={{ width: 320, maxHeight: 400, overflowY: 'auto' }}>
      {items.map((n) => (
        <Flex key={n.id} vertical gap={2}>
          <Flex justify="space-between" gap={8}>
            <Text strong>{n.subject ?? 'Повідомлення'}</Text>
            <Tag>{CHANNEL_LABELS[n.channel]}</Tag>
          </Flex>
          <Text>{n.message}</Text>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {dayjs(n.created_at).format('D MMMM, HH:mm')}
          </Text>
        </Flex>
      ))}
    </Flex>
  ) : (
    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Сповіщень немає" />
  );

  return (
    <Popover
      content={content}
      title="Сповіщення"
      trigger="click"
      placement="bottomRight"
      onOpenChange={markSeen}
    >
      <Badge dot={hasUnseen} offset={[-6, 6]}>
        <Button type="text" shape="circle" icon={<BellOutlined />} aria-label="Сповіщення" />
      </Badge>
    </Popover>
  );
}
