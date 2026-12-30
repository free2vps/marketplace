// Disimpan hanya dalam memori tab; tidak menyimpan token atau kata sandi.
let active = false;
const listeners = new Set();
export function observeRecoveryEvent(event, session) {
  if (event === 'PASSWORD_RECOVERY' && session) active = true;
  else if (event === 'SIGNED_OUT' || event === 'SIGNED_IN') active = false;
  else return;
  for (const listener of listeners) listener(active);
}
export function subscribeRecovery(listener) {
  listeners.add(listener);
  listener(active);
  return () => listeners.delete(listener);
}
export function clearRecovery() {
  active = false;
  for (const listener of listeners) listener(false);
}
