import forwardIcon from '../forward.svg';

const strokeWidth = 8;

export const stopSVG = (
  <svg width="100%" height="100%" viewBox='0 0 100 100' xmlns='http://w3.org'>
    <rect x='10' y='10' width='80' height='80'></rect>
  </svg>
);

export const playSVG = (
  <svg width="100%" height="100%" viewBox="0 0 100 100" xmlns="http://w3.org">
    <polygon points="20,10 20,90 85,50" fill="transparent" stroke='#000000' strokeWidth={strokeWidth}/>
  </svg>
);

export const pauseSVG = (
  <svg width='100%' height='100%' viewBox='0 0 100 100' xmlns='http://w3.org'>
    <rect x='15' width='25' y='15' height='70' fill='transparent' stroke='#000000' strokeWidth={strokeWidth}/>
    <rect x='60' width='25' y='15' height='70' fill='transparent' stroke='#000000' strokeWidth={strokeWidth}/>
  </svg>
);
// export const pauseSVG = <img src={pauseIcon}></img>;

export const toEndSVG = <img src={forwardIcon} role="img"></img>;
export const toBeginningSVG = <img src={forwardIcon} role="img" style={{transform: 'rotate(180deg)'}}></img>;

const seekPolygon = (
  <polygon
    points={`
      15,90
      15,10
      ${55 - strokeWidth},35
      ${55 - strokeWidth},10
      ${100 - strokeWidth},50
      ${55 - strokeWidth},90
      ${55 - strokeWidth},65
    `}
    fill="transparent" stroke='#000000' strokeWidth={`${strokeWidth}`}
  />
);
export const seekBackSVG = (
  <svg width='100%' height='100%' viewBox='0 0 100 100' xmlns='http://w3.org' style={{transform: 'rotate(180deg)'}}>
    {seekPolygon}
  </svg>
);
export const seekForwardSVG = (
  <svg width='100%' height='100%' viewBox='0 0 100 100' xmlns='http://w3.org'>
    {seekPolygon}
  </svg>
);

export const recordSVG = (
  <svg width='100%' height='100%' viewBox='0 0 100 100' xmlns='http://w3.org'>
    <circle cx={50} cy={50} r={30} fill='red'/>
  </svg>
)
export const recordProgressSVG = (
  <svg width='100%' height='100%' viewBox='0 0 100 100' xmlns='http://w3.org'>
    <circle cx={50} cy={50} r={50} fill='rgb(255, 155, 155)' />
    <circle cx={50} cy={50} r={30} fill='red' />
  </svg>
)