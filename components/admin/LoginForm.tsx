'use client';

import { useActionState } from 'react';
import { login } from '@/app/admin/actions';

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="adm-form">
      <label>Password<input name="password" type="password" required autoFocus autoComplete="current-password" /></label>
      {state?.error && <p className="adm-error" role="alert">{state.error}</p>}
      <button type="submit" className="adm-btn" disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</button>
    </form>
  );
}
