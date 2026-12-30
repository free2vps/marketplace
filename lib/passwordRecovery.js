export function recoveryRedirect(origin) {
  return new URL('/atur-ulang-kata-sandi', origin).toString();
}

export async function requestPasswordRecovery(client, email, origin) {
  const { error } = await client.auth.resetPasswordForEmail(email.trim(), { redirectTo: recoveryRedirect(origin) });
  if (error) throw error;
}

export async function updateRecoveredPassword(client, password, confirmation) {
  if (password.length < 6) throw new Error('Kata sandi minimal 6 karakter.');
  if (password !== confirmation) throw new Error('Konfirmasi kata sandi tidak cocok.');
  const { error } = await client.auth.updateUser({ password });
  if (error) throw error;
}
