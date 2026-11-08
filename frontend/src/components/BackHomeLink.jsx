import { ArrowLeftOutlined } from '@ant-design/icons';
import LinkButton from './LinkButton';

// Top-left "back to the landing page" button on sign in / sign up
export default function BackHomeLink() {
  return (
    <LinkButton to="/" className="back-home" type="text" icon={<ArrowLeftOutlined />}>
      На головну
    </LinkButton>
  );
}
