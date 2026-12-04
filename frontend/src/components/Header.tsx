function Header() {
  return (
    <header className='header'>
      <div className='header__buttonsWrapper'>
        <button className='header__button'>Імпорт</button>
        <button className='header__button'>Експорт</button>
        <button className='header__button'>Редагування</button>
        <button className='header__button'>Ефекти</button>
        <button className='header__button'>Хмара</button>
      </div>
      <div className='header__buttonsWrapper'>
        <button className='header__button'>Обліковий запис</button>
        <button className='header__button'>Більше</button>
      </div>
    </header>
  );
}

export default Header;
