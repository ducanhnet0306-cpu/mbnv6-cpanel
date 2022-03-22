import { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';
import Cropper from 'react-cropper';
import CropperStyle from 'styles/cropper';
import { mediasServices } from 'services';
import { toast } from 'react-toastify';
import { Button } from '@mui/material';
import Rotate90DegreesCwIcon from '@mui/icons-material/Rotate90DegreesCw';
import { LoadingButton } from '@mui/lab';

/* Modal Content */
const ModalContentWrapper = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 12px 10px;
  background-color: var(--cement-darkest);
  border-radius: 8px;
  button {
    margin-top: 20px;
    padding: 10px 30px;
    cursor: pointer;
  }
`;

const CropperWrapper = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  .cropper-view-box {
    display: none;
  }
  .cropper-modal {
    opacity: 0;
  }
`;

const GroupBtnAction = styled.div`
  width: 100%;
  display: flex;
  justify-content: center;
  button:first-child {
    margin-right: 10px;
  }
`;

export const EditImageModalContent = props => {
  const { isActive, setImageEdit, imageEdit, setFiles, files, setIsActive } =
    props;
  const [spinner, setSpinner] = useState(false);
  const [cropper, setCropper] = useState();

  const cropperRef = useRef();

  useEffect(() => {
    if (!isActive) {
      setImageEdit(null);
    }
  }, [isActive]);

  const rotateClick = () => {
    cropperRef.current?.cropper.rotate(90);
    imageEdit.rotateNumber =
      imageEdit.rotateNumber < 3 ? imageEdit.rotateNumber + 1 : 0;
    setImageEdit(imageEdit);
  };

  const handleSave = async () => {
    if (typeof cropper !== 'undefined') {
      setSpinner(true);
      const resp = await mediasServices.putRotate(imageEdit.id, {
        id: imageEdit.id,
        rotate: imageEdit.rotateNumber
      });
      if (resp.success) {
        const objIndex = files.findIndex(item => item.id == imageEdit.id);
        const updatedObj = {
          ...files[objIndex],
          url: resp.response.url,
          thumb_url: resp.response.thumb_url,
          rotateNumber: imageEdit.rotateNumber
        };
        const updatedProjects = [
          ...files.slice(0, objIndex),
          updatedObj,
          ...files.slice(objIndex + 1)
        ];
        setFiles(updatedProjects);
        toast.success(resp.response.message);
        setIsActive(false);
      } else {
        toast.error(resp.response.message);
        setIsActive(false);
      }
      setSpinner(false);
    }
  };

  return (
    <ModalContentWrapper>
      <CropperStyle />
      <CropperWrapper>
        <Cropper
          ref={cropperRef}
          style={{ height: '380px', width: '100%' }}
          zoomTo={0}
          initialAspectRatio={1}
          src={imageEdit.url}
          viewMode={1}
          background={false}
          responsive={true}
          checkOrientation={false}
          autoCropArea={1}
          onInitialized={instance => {
            setCropper(instance);
          }}
          guides={false}
          center={false}
          cropBoxMovable={false}
          cropBoxResizable={false}
          zoomOnWheel={false}
          mouseWheelZoom={false}
          allowMouseWheelZoom={false}
          dragMode="none"
        />
        <GroupBtnAction>
          <Button
            variant="outlined"
            onClick={rotateClick}
            startIcon={<Rotate90DegreesCwIcon />}
          >
            Xoay hình
          </Button>
          <LoadingButton
            variant="outlined"
            onClick={handleSave}
            loading={spinner}
          >
            <span>Lưu</span>
          </LoadingButton>
        </GroupBtnAction>
      </CropperWrapper>
    </ModalContentWrapper>
  );
};
