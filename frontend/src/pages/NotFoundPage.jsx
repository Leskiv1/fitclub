import { Result } from 'antd';
import LinkButton from '../components/LinkButton';

export default function NotFoundPage() {
  return (
    <Result
      status="404"
      title="404"
      subTitle="Сторінку не знайдено"
      extra={
        <LinkButton to="/" type="primary">
          На головну
        </LinkButton>
      }
    />
  );
}
