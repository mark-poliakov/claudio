import pauseIcon from '../pause.svg';
import forwardIcon from '../forward.svg';

export const stopSVG = (
  <svg width="100%" height="100%" viewBox='0 0 100 100' xmlns='http://w3.org'>
    <rect x='10' y='10' width='80' height='80'></rect>
  </svg>
);

export const playSVG = (
  <svg width="100%" height="100%" viewBox="0 0 100 100" xmlns="http://w3.org">
    <polygon points="15,10 15,90 90,50" fill="#000000"/>
  </svg>
)

export const pauseSVG = <img src={pauseIcon}></img>;

export const toEndSVG = <img src={forwardIcon} role="img"></img>;
export const toBeginningSVG = <img src={forwardIcon} role="img" style={{transform: 'rotate(180deg)'}}></img>;