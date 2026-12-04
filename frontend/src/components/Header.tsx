import type WaveSurfer from "wavesurfer.js";

interface HeaderProps {
  wavesurfer: WaveSurfer | null,
}

function Header({ wavesurfer }: HeaderProps) {
  return (
    <header className='header'>
      <div className='header__buttonsWrapper'>
        <label className='header__button' htmlFor='import'>Імпорт</label>
        <input
          style={{display: 'none'}}
          type='file'
          id='import'
          accept='audio/*'
          onChange={(event) => {
            if (!event.target.files) {
              return;
            }
            const file = event.target.files[0];
            if (!file) {
              return;
            }
            if (file.size > 0) {
              wavesurfer?.loadBlob(file);
              if (!wavesurfer) console.log('wwavesurfer is empty')
            } else {
              console.warn('File is empty — nothing to load.');
            }
          }}
        ></input>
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
