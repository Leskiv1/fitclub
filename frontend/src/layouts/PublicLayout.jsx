import { Suspense } from 'react';
import { Flex, Layout } from 'antd';
import { Outlet } from 'react-router-dom';
import { homePathFor } from '../auth/roles';
import useAuth from '../auth/useAuth';
import Logo from '../components/Logo';
import PageSpinner from '../components/PageSpinner';
import LinkButton from '../components/LinkButton';

const { Header, Content, Footer } = Layout;

// Landing, sign in and sign up: open to guests
export default function PublicLayout() {
  const { user } = useAuth();

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header className="app-header">
        <Logo />
        <Flex gap={8}>
          {user ? (
            <LinkButton to={homePathFor(user)} type="primary">
              Мій кабінет
            </LinkButton>
          ) : (
            <>
              <LinkButton to="/login">Увійти</LinkButton>
              <LinkButton to="/register" className="hide-xs" type="primary">
                Реєстрація
              </LinkButton>
            </>
          )}
        </Flex>
      </Header>
      <Content>
        <Suspense fallback={<PageSpinner />}>
          <Outlet />
        </Suspense>
      </Content>
      <Footer className="app-footer">© {new Date().getFullYear()} FitClub</Footer>
    </Layout>
  );
}
