import { Tag } from 'antd';
import { dayjs, ISO_DATE } from '../utils/dates';
import { BOOKING_STATUS, MEMBERSHIP_STATUS } from '../utils/format';

// Colors of the membership states (State pattern on the server) and of booking statuses
export function MembershipStatusTag({ status }) {
  const { label, color } = MEMBERSHIP_STATUS[status] ?? { label: status, color: 'default' };
  return <Tag color={color}>{label}</Tag>;
}

// The state plus its dates: "active" that has not started yet or whose end date has passed (before the
// daily check marks it expired) must not look like a membership valid today
export function MembershipTag({ membership }) {
  const today = dayjs().format(ISO_DATE);
  if (membership.status === 'active' && membership.end_date < today) {
    return <Tag color="red">Термін минув</Tag>;
  }
  if (membership.status === 'active' && membership.start_date > today) {
    return <Tag color="blue">З {dayjs(membership.start_date).format('DD.MM')}</Tag>;
  }
  return <MembershipStatusTag status={membership.status} />;
}

export function BookingStatusTag({ status }) {
  const { label, color } = BOOKING_STATUS[status] ?? { label: status, color: 'default' };
  return <Tag color={color}>{label}</Tag>;
}
