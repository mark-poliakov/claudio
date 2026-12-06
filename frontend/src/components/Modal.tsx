import type { ReactElement } from "react";

interface ModalProps {
  handleClose: () => void,
  children: ReactElement,
}

function Modal({ handleClose, children }: ModalProps) {
  return (
    <div className='modalBackground'>
      <div className='modalContainer bordered'>
        <div className='modalCloseIcon' onClick={handleClose}>X</div>
        {children}
      </div>
    </div>
  );
}

export default Modal;