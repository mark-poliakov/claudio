import { useEffect, useRef, useState, type MouseEvent, type ReactElement } from "react";

export const MODAL_CLICK_GUARD_MS = 500;

interface ModalProps {
  handleClose: () => void,
  children: ReactElement,
}

function Modal({ handleClose, children }: ModalProps) {
  const [clicksEnabled, setClicksEnabled] = useState(false);
  const handleCloseRef = useRef(handleClose);

  useEffect(() => {
    handleCloseRef.current = handleClose;
  }, [handleClose]);

  useEffect(() => {
    const timer = window.setTimeout(
      () => setClicksEnabled(true),
      MODAL_CLICK_GUARD_MS,
    );
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') handleCloseRef.current();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const blockOpeningClicks = (event: MouseEvent) => {
    if (clicksEnabled) return;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <div className='modalBackground' role="presentation" onClickCapture={blockOpeningClicks} onMouseDown={(event) => {
      if (!clicksEnabled) {
        blockOpeningClicks(event);
        return;
      }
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