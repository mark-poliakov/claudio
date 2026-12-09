import { useEffect, type ReactElement } from "react";

interface ModalProps {
  handleClose: () => void,
  children: ReactElement,
}

function Modal({ handleClose, children }: ModalProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') handleClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleClose]);

  return (
    <div className='modalBackground' role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) handleClose();
    }}>
      <div className='modalContainer bordered' role="dialog" aria-modal="true">
        <button className='modalCloseIcon' type="button" onClick={handleClose} aria-label="Закрити">X</button>
        {children}
      </div>
    </div>
  );
}

export default Modal;