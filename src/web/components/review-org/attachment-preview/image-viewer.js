import { useWindowSize } from 'hooks';
import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';

const ImageWrapper = styled.div`
  img {
    margin: auto;
    display: block;
  }
`;

function ImageViewer({ file }) {
  const windowSize = useWindowSize();

  const [imageSize, setImageSize] = useState({ width: 'auto', height: 'auto' });

  const imgRef = useRef(null);

  useEffect(() => {
    if (windowSize.width > 0 && windowSize.height > 0 && imgRef.current) {
      const { naturalWidth, naturalHeight } = imgRef.current;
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
  }, [windowSize]);

  return (
    <ImageWrapper>
      <img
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
