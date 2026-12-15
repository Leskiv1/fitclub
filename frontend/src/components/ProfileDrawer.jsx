import { useCallback, useState } from 'react';
import { Alert, App, Button, Divider, Drawer, Form, Input, Radio, Typography } from 'antd';
import { changePassword, updateProfile } from '../api/auth';
import { fetchClient } from '../api/clients';
import { CLIENT } from '../auth/roles';
import useAuth from '../auth/useAuth';
import useApi from '../hooks/useApi';
import { getErrorMessage } from '../utils/errors';
import { CHANNEL_LABELS } from '../utils/format';
import { normalizePhone, passwordRules, phoneRules } from '../utils/validation';

const { Text } = Typography;

function ContactsForm({ clientId }) {
  const { message } = App.useApp();
  const load = useCallback(() => fetchClient(clientId), [clientId]);
  const { data: client } = useApi(load);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  if (!client) return null;

  const save = async (values) => {
    setSaving(true);
    setError(null);
    try {
      await updateProfile(values);
      message.success('Контактні дані збережено');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Form
      layout="vertical"
      requiredMark={false}
      onFinish={save}
      initialValues={{ phone: client.phone, notification_channel: client.notification_channel }}
    >
      <Text type="secondary" style={{ display: 'block', marginBottom: 12 }}>
        {client.full_name} · {client.email}. ПІБ і email змінює рецепція.
      </Text>
      {error && <Alert type="error" showIcon title={error} style={{ marginBottom: 12 }} />}
      <Form.Item name="phone" label="Телефон" normalize={normalizePhone} rules={phoneRules}>
        <Input />
      </Form.Item>
      <Form.Item name="notification_channel" label="Як повідомляти про закінчення абонемента">
        <Radio.Group
          optionType="button"
          options={Object.entries(CHANNEL_LABELS).map(([value, label]) => ({ value, label }))}
        />
      </Form.Item>
      <Button type="primary" htmlType="submit" loading={saving}>
        Зберегти контакти
      </Button>
    </Form>
  );
}

function PasswordForm() {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const save = async ({ current, password }) => {
    setSaving(true);
    setError(null);
    try {
      await changePassword(current, password);
      message.success('Пароль змінено');
      form.resetFields();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Form form={form} layout="vertical" requiredMark={false} onFinish={save}>
      {error && <Alert type="error" showIcon title={error} style={{ marginBottom: 12 }} />}
      <Form.Item
        name="current"
        label="Поточний пароль"
        rules={[{ required: true, message: 'Введіть поточний пароль' }]}
      >
        <Input.Password autoComplete="current-password" />
      </Form.Item>
      <Form.Item name="password" label="Новий пароль" rules={passwordRules}>
        <Input.Password autoComplete="new-password" />
      </Form.Item>
      <Form.Item
        name="confirm"
        label="Повторіть новий пароль"
        dependencies={['password']}
        rules={[
          { required: true, message: 'Повторіть пароль' },
          ({ getFieldValue }) => ({
            validator: (_, value) =>
              !value || getFieldValue('password') === value
                ? Promise.resolve()
                : Promise.reject(new Error('Паролі не збігаються')),
          }),
        ]}
      >
        <Input.Password autoComplete="new-password" />
      </Form.Item>
      <Button htmlType="submit" loading={saving}>
        Змінити пароль
      </Button>
    </Form>
  );
}

// "Мій профіль": a client edits contacts; every role can change the password
export default function ProfileDrawer({ open, onClose }) {
  const { user } = useAuth();
  return (
    <Drawer open={open} onClose={onClose} title="Мій профіль" size={420} destroyOnHidden>
      {user.role === CLIENT && user.client_id && (
        <>
          <ContactsForm clientId={user.client_id} />
          <Divider />
        </>
      )}
      <PasswordForm />
    </Drawer>
  );
}
