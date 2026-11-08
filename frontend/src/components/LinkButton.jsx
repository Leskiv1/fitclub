import { Button } from 'antd';
import { useNavigate } from 'react-router-dom';

// A button that opens a route. <Link><Button/></Link> would nest a <button> inside an <a>,
// which is invalid HTML (and two focusable elements for one action)
export default function LinkButton({ to, state, replace, onClick, ...buttonProps }) {
  const navigate = useNavigate();
  return (
    <Button
      {...buttonProps}
      onClick={(event) => {
        onClick?.(event);
        navigate(to, { state, replace });
      }}
    />
  );
}
