import React from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadImageWrapper, IconCamera, IconAdd } from './style';

const UploadImage = props => {
  const { sizeMin, maxFile, maxSize, onDrop, filesLength, disabled } = props;

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: 'image/jpeg,image/gif,image/png,image/webp',
    maxFiles: filesLength < maxFile ? maxFile - filesLength : maxFile,
    maxSize: maxSize
  });

  return (
    <>
      <UploadImageWrapper
        sizeMin={sizeMin}
        disabled={disabled}
        {...getRootProps()}
      >
        <input {...getInputProps()} />
        {sizeMin ? (
          <IconAdd />
        ) : (
          <>
            <IconCamera />
            <p>Kéo hình ảnh vào đây hoặc click để chọn.</p>
          </>
        )}
      </UploadImageWrapper>
    </>
  );
};

export default UploadImage;
