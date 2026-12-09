import { useEffect, useState } from 'react';
import { getCurrentUser, hasSession, login, register, signOut, type AuthUser } from '../../app/api';

interface AccountScreenProps {
  handleClose: () => void;
}

function AccountScreen({ handleClose }: AccountScreenProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!hasSession()) return;
    getCurrentUser()
      .then(setUser)
      .catch(() => signOut());
  }, []);

  const handleSubmit = async (event: React.SubmitEvent) => {
    event.preventDefault();
    setError('');
    const normalizedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Введіть коректну адресу електронної пошти.');
      return;
    }
    if (!password) {
      setError('Введіть пароль.');
      return;
    }
    if (password.length > 72) {
      setError('Пароль не може бути довшим за 72 символи.');
      return;
    }
    if (mode === 'signup' && password.length < 8) {
      setError('Пароль має містити щонайменше 8 символів.');
      return;
    }
    if (mode === 'signup' && password !== confirmPassword) {
      setError('Паролі не збігаються. Перевірте підтвердження пароля.');
      return;
    }

    setIsSubmitting(true);
    try {
      const nextUser =
        mode === 'signin'
          ? await login(normalizedEmail, password)
          : await register(normalizedEmail, password, name);
      setUser(nextUser);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Трапилася помилка');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (user) {
    return (
      <>
        <h2>Обліковий запис</h2>
        <p>Ви ввійшли як: {user.name || user.email}</p>
        {user.name && <p>Пошта: {user.email}</p>}
        <div className="modalButtonsContainer">
          <button type="button" onClick={() => { signOut(); setUser(null); }}>Вийти з облікового запису</button>
          <button type="button" onClick={handleClose}>Закрити</button>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="modalContentContainer">
        <h2>{mode === 'signin' ? 'Вхід' : 'Реєстрація'}</h2>
        <form className="accountForm" noValidate onSubmit={handleSubmit} id='accountForm'>
          {mode === 'signup' && (
            <label>
              Ім'я
              <input value={name} onChange={(event) => setName(event.target.value)} />
            </label>
          )}
          <label>
            Email
            <input type="email" autoComplete="email" value={email} aria-invalid={Boolean(error)} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label>
            Пароль
            <input
              type="password"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              value={password}
              aria-invalid={Boolean(error)}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          {mode === 'signup' && (
            <label>
              Підтвердження пароля
              <input
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                aria-invalid={Boolean(error) && password !== confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
              />
            </label>
          )}
          {error && <p className="formError" role="alert" style={{marginTop: '0'}}>{error}</p>}
        </form>
      </div>
      <div className="modalButtonsContainer">
        <button type="submit" disabled={isSubmitting} form='accountForm'>
          {isSubmitting ? 'Зачекайте…' : mode === 'signin' ? 'Увійти' : 'Зареєструватися'}
        </button>
        <button
          type="button"
          onClick={() => {
            setError('');
            setConfirmPassword('');
            setMode(mode === 'signin' ? 'signup' : 'signin');
          }}
        >
          {mode === 'signin' ? 'Створити акаунт' : 'У мене вже є акаунт'}
        </button>
        <button type="button" onClick={handleClose}>Закрити</button>
      </div>
    </>
  );
}

export default AccountScreen;
