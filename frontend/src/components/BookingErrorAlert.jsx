import { Alert } from 'antd';
import { getErrorCode, getErrorMessage } from '../utils/errors';
import LinkButton from './LinkButton';

// Booking refusals (Chain of Responsibility on the server) that a new membership resolves
const NEEDS_MEMBERSHIP = ['no_membership', 'membership_expired', 'no_visits_left'];

export default function BookingErrorAlert({ error }) {
  if (!error) return null;
  return (
    <Alert
      type="error"
      showIcon
      title={getErrorMessage(error)}
      action={
        NEEDS_MEMBERSHIP.includes(getErrorCode(error)) && (
          <LinkButton to="/my/purchase" size="small" type="primary">
            Оформити абонемент
          </LinkButton>
        )
      }
    />
  );
}
