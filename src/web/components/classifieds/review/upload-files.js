import UploadMulti from 'components/common/upload-multi';
import React, { useRef } from 'react';
import styled from 'styled-components';

const UploadFilesWrapper = styled.div`
  width: 500px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const UploadTitle = styled.div`
  font-weight: 600;
  line-height: 150%;
  color: #000000;
`;

const UploadFilesItemWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  border: 1px solid #0671ca;
  border-radius: 8px;
  padding: 6px 12px;
  width: fit-content;
  cursor: pointer;

  span {
    font-size: 14px;
    line-height: 150%;
    color: #0671ca;
  }
`;

const acceptFile = {
  'application/pdf': ['.pdf'],
  'image/jpeg': ['.jpeg'],
  'image/png': ['.png'],
  'application/msword': ['.doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': [
    '.docx'
  ]
};

const maxFiles = 15;

const UploadFiles = ({ files = [], setFiles }) => {
  const uploadRef = useRef();

  const handleOpenUpload = () => {
    uploadRef.current.click();
  };
  return (
    <UploadFilesWrapper>
      <UploadTitle>Giấy tờ liên quan</UploadTitle>
      {files.length === 0 ? (
        <UploadFilesItemWrapper onClick={handleOpenUpload}>
          <img
            src="/images/icon/20/arrow/up/arrow-up-blue.svg"
            alt=""
            width={20}
            height={20}
          />
          <span>Tải lên</span>
        </UploadFilesItemWrapper>
      ) : (
        <>
          {files.map(file => (
            <UploadFilesItemWrapper>
              <span>{file.title}</span>
              <img
                src="/images/icon/20/close/lineal.svg"
                alt=""
                width={20}
                height={20}
              />
            </UploadFilesItemWrapper>
          ))}

          {files.length < 15 && (
            <UploadFilesItemWrapper onClick={handleOpenUpload}>
              <img
                src="/images/icon/20/arrow/up/arrow-up-blue.svg"
                alt=""
                width={20}
                height={20}
              />
              <span>Tải lên</span>
            </UploadFilesItemWrapper>
          )}
        </>
      )}

      <UploadMulti
        maxFiles={maxFiles}
        files={files}
        setFiles={setFiles}
        size={4}
        acceptFile={acceptFile}
        ref={uploadRef}
      />
    </UploadFilesWrapper>
  );
};

export default UploadFiles;
