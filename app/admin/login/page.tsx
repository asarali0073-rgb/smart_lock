import LoginForm from '@/components/admin/LoginForm';

export default function LoginPage() {
  return (
    <main className="adm-login">
      <div className="adm-login-card">
        <span className="adm-mark" aria-hidden="true"><span /></span>
        <h1>Secure<em>Lux</em></h1>
        <p>Admin sign in</p>
        <LoginForm />
      </div>
    </main>
  );
}
