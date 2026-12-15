import { Result } from 'antd';
import LinkButton from '../components/LinkButton';

export default function ForbiddenPage() {
  return (
    <Result
      status="403"
      title="403"
      subTitle="Ця сторінка недоступна для вашої ролі"
      extra={
        <LinkButton to="/" type="primary">
          На головну
        </LinkButton>
      }
    />
  );
}
