import apiClient from './client';

export async function login(email, password) {
  const { data } = await apiClient.post('/auth/login', { email, password });
  return data;
}

export async function register(payload) {
  const { data } = await apiClient.post('/auth/register', payload);
  return data;
}

export async function fetchMe() {
  const { data } = await apiClient.get('/auth/me');
  return data;
}

// A client changes their own phone / notification channel
export async function updateProfile(payload) {
  const { data } = await apiClient.patch('/auth/me', payload);
  return data;
}

// Any role; a wrong current password is a 422 (the user stays signed in)
export async function changePassword(currentPassword, newPassword) {
  await apiClient.post('/auth/password', {
    current_password: currentPassword,
    new_password: newPassword,
  });
}
