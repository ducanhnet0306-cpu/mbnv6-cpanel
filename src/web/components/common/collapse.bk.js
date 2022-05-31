// import { useEffect, useState } from 'react';
// import PropTypes from 'prop-types';

// export const Collapse = props => {
//   const { children, collapse, minWidth, maxWidth, isVertical, isMinimal } =
//     props;

//   const [width, setWidth] = useState(minWidth);
//   const [hover, setHover] = useState(false);

//   useEffect(() => {
//     collapse ? setWidth(maxWidth) : setWidth(minWidth);
//   }, [collapse]);

//   const handleOnMouseOver = () => {
//     if (isVertical && !collapse) setHover(true);
//   };

//   const handleOnMouseLeave = () => {
//     if (isVertical && !collapse) setHover(false);
//   };

//   const wrapper = {
//     flexShrink: 0,
//     height: '100%',
//     left: 0,
//     top: 0,
//     transition: 'all ease .3s',
//     width: isVertical ? width : minWidth,
//     zIndex: 1000
//   };

//   const is_overlap =
//     (isVertical && !collapse && hover) || (isMinimal && collapse);
//   const container = {
//     height: '100%',
//     transition: 'all ease .3s',
//     minWidth: isVertical ? '57px' : '0',
//     width: is_overlap ? '250px' : width,
//     overflowX: 'clip',
//     overflowY: 'auto',
//     paddingBottom: '50px',
//     borderRight: '1px solid #ccc',
//     backgroundColor: '#fff'
//   };
//   return (
//     <div style={{ ...wrapper }}>
//       <div
//         className="sx-scrollbar"
//         style={{ ...container }}
//         onMouseOver={handleOnMouseOver}
//         onMouseLeave={handleOnMouseLeave}
//       >
//         {children}
//       </div>
//     </div>
//   );
// };

// Collapse.propTypes = {
//   children: PropTypes.element,
//   collapse: PropTypes.bool,
//   minWidth: PropTypes.string,
//   maxWidth: PropTypes.string,
//   isVertical: PropTypes.bool
// };

// Collapse.defaultProps = {
//   isVertical: false,
//   isMinimal: false,
//   minWidth: '0',
//   maxWidth: '250px'
// };
