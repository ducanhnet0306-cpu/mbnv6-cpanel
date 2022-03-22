import React from 'react';
import { device } from 'styles/break-points';
import { Modal } from '../modal';
import { EditImageModalContent } from './edit-image-modal-content';

const EditImageModal = props => {
  const { isActive, setIsActive, imageEdit, setImageEdit, files, setFiles } =
    props;
  if (!imageEdit.url) {
    return <></>;
  }
  return (
    <Modal
      isVisible={isActive}
      isShowButtonClose={true}
      onClose={() => setIsActive(false)}
      cssBody={`
          ${device.down.sm`
            max-width: 320px;
          `}
          max-width: 800px;
        `}
      renderContent={() => {
        return (
          <EditImageModalContent
            isActive={isActive}
            imageEdit={imageEdit}
            setImageEdit={setImageEdit}
            files={files}
            setFiles={setFiles}
            setIsActive={setIsActive}
          />
        );
      }}
    />
  );
};

export default EditImageModal;
