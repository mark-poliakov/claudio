import { useEffect, useState } from 'react';
import { getCurrentUser, hasSession, login, register, signOut, type AuthUser } from '../../app/api';

interface AccountScreenProps {
  handleClose: () => void;
}

function AccountScreen({ handleClose }: AccountScreenProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!hasSession()) return;
    getCurrentUser()
      .then(setUser)
      .catch(() => signOut());
  }, []);

  const handleSubmit = async () => {
    setError('');
    try {
      const nextUser =
        mode === 'signin'
          ? await login(email, password)
          : await register(email, password, name);
      setUser(nextUser);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Трапилася помилка');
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
      <h2>{mode === 'signin' ? 'Вхід' : 'Реєстрація'}</h2>
      <div className="accountForm">
        {mode === 'signup' && (
          <label>
            Ім'я
            <input value={name} onChange={(event) => setName(event.target.value)} />
          </label>
        )}
        <label>
          Email
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <label>
          Пароль
          <input type="password" value={password} minLength={8} onChange={(event) => setPassword(event.target.value)} />
        </label>
        {error && <p className="formError" role="alert">{error}</p>}
      </div>
      <div className="modalButtonsContainer">
        <button
          type="button"
          onClick={() => {
            setError('');
            setMode(mode === 'signin' ? 'signup' : 'signin')
          }}
        >
          {mode === 'signin' ? 'Створити акаунт' : 'У мене вже є акаунт'}
        </button>
        <button type="button" onClick={handleSubmit} disabled={!email || password.length < (mode === 'signup' ? 8 : 1)}>
          {mode === 'signin' ? 'Увійти' : 'Зареєструватися'}
        </button>
        <button type="button" onClick={handleClose}>Закрити</button>
      </div>
    </>
  );
}

export default AccountScreen;
