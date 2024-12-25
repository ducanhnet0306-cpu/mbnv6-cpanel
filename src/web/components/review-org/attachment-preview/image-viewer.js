import { useIsMobile, useWindowSize } from 'hooks';
import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';

const ImageWrapper = styled.div`
  img {
    margin: auto;
    display: block;

    cursor: ${props => (props.isZoomIn ? 'zoom-in' : 'zoom-out')};
  }
`;

function ImageViewer({ file }) {
  const windowSize = useWindowSize();

  const isMobile = useIsMobile();

  const [imageSize, setImageSize] = useState({ width: 'auto', height: 'auto' });
  const [isZoomIn, setIsZoomIn] = useState(true);

  const imgRef = useRef(null);
  const { naturalWidth, naturalHeight } = imgRef.current || {};

  useEffect(() => {
    calculateImageSize();
  }, [windowSize]);

  const calculateImageSize = () => {
    if (windowSize.width > 0 && windowSize.height > 0 && imgRef.current) {
      const ratio = naturalWidth / naturalHeight;
      const maxWidth = window.innerWidth;
      const maxHeight = window.innerHeight;

      let width = maxWidth;
      let height = width / ratio;

      if (height > maxHeight) {
        height = maxHeight;
        width = height * ratio;
      }

      setImageSize({ width: Math.floor(width), height });
    }
  };

  const onZoom = () => {
    if (!isMobile) {
      if (isZoomIn) {
        setImageSize({ width: naturalWidth, height: naturalHeight });
      } else {
        calculateImageSize();
      }
      setIsZoomIn(!isZoomIn);
    }
  };

  return (
    <ImageWrapper isZoomIn={isZoomIn}>
      <img
        onClick={onZoom}
        ref={imgRef}
        alt={file.title}
        src={file.url}
        width={imageSize.width}
        height={imageSize.height}
      />
    </ImageWrapper>
  );
}

export default ImageViewer;
