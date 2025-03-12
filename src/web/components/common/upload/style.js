import { device } from 'styles/break-points';
import styled, { keyframes } from 'styled-components';
import { UPLOAD_IMAGE_STATUS } from 'utils';

export const StepUploadImgWrapper = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  p {
    text-align: center;
    padding: 10px 0px;
  }
  ${device.down.lg`
  width: 100%;
  p {
    text-align: left;
    padding-top: 0px;
    font-size: 14px;
    color: var(--cement-darker);
  }
`}
`;

export const ImageUploadWrapper = styled.div`
  width: 500px;
  display: flex;
  flex-wrap: wrap;
  padding-top: 8px;
  ${device.down.md`
  margin-left: 4px;
`}
`;

export const ImagePreviewBlock = styled.div`
  width: 108px;
  height: 108px;
  border-radius: 8px;
  display: flex;
  justify-content: center;
  position: relative;
  overflow: hidden;
  margin-right: 6px;
  margin-bottom: 10px;
  flex: 0 1 calc(20% - 6px);
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  ${device.down.md`
  flex: 0 calc(33.333% - 7px);
`}
`;

export const ImageNumberWrapper = styled.div`
  display: flex;
  justify-content: center;
  p {
    padding: 0px;
    color: var(--cement-dark);
    font-size: 14px;
  }
`;

export const SlideWrapper = styled.div`
  display: flex;
  flex-direction: column;
  padding: 14px 0px;
`;

export const SlideHead = styled.div`
  width: 100%;
  display: flex;
  justify-content: space-between;
  p {
    font-size: 14px;
    &:first-child {
      font-weight: 700;
    }
    &:last-child {
      color: var(--default);
      cursor: pointer;
    }
  }
`;

export const Error = styled.span`
  display: ${props => (props.show ? 'block' : 'none')};
  font-size: 12px;
  color: var(--state-negative);
`;

export const UploadImageWrapper = styled.div`
  width: ${props => (props.sizeMin ? '108px' : '100%')};
  height: ${props => (props.sizeMin ? '108px' : '109px')};
  cursor: pointer;
  border-width: 2px;
  border-radius: 2px;
  border-color: #eeeeee;
  border-style: dashed;
  background: white;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: white;
  span {
    color: var(--default);
    font-size: 12px;
  }
  ${device.down.md`
    flex: 0 calc(33.333% - 7px);
  `}
  ${props => (props.disabled ? 'pointer-events: none; opacity: 0.5;' : null)}
`;

export const IconCamera = styled.div`
  width: 48px;
  height: 48px;
  background: url(/images/icon/48/camera/fill-color.svg) no-repeat center;
`;
export const IconAdd = styled(IconCamera)`
  background: url(/images/icon/48/add/lineal.svg) no-repeat center;
`;

export const ImageUploadBlock = styled.div`
  width: 108px;
  height: 108px;
  ${props =>
    props.status == UPLOAD_IMAGE_STATUS.success
      ? 'border: none;'
      : `border: 1px dashed var(${
          props.status == UPLOAD_IMAGE_STATUS.ERROR
            ? '--state-negative'
            : '--light'
        });`}
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background-color: ${props =>
    props.status == UPLOAD_IMAGE_STATUS.ERROR
      ? 'rgba(237, 111, 103, 0.2)'
      : 'var(--lightest)'};
  position: relative;
  overflow: hidden;
  margin-right: 6px;
  margin-bottom: 10px;
  flex: 0 1 calc(20% - 6px);
  p {
    font-size: 12px;
    font-weight: 700;
    color: var(--state-negative);
  }
  img {
    width: 98px;
    height: 98px;
    object-fit: cover;
    border-radius: 8px;
  }
  ${device.down.md`
    flex: 0 calc(33.333% - 7px);
  `}
  :hover {
    cursor: move;
  }
`;

export const ButtonRemove = styled.div`
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background-color: var(--state-white);
  position: absolute;
  right: 6px;
  top: 6px;
  cursor: pointer;
  &::before {
    content: '';
    width: 24px;
    height: 24px;
    background: url(/images/icon/24/close/close-white-bg.svg) no-repeat center;
    position: absolute;
    top: 6px;
  }
`;

export const ButtonDownload = styled.div`
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background-color: var(--state-white);
  position: absolute;
  left: 6px;
  bottom: 6px;
  cursor: pointer;
  &::before {
    content: '';
    width: 24px;
    height: 24px;
    background: url(/images/icon/24/download/download-white-bg.svg) no-repeat
      center;
    position: absolute;
    bottom: 8px;
  }
`;

export const IconError = styled.div`
  width: 20px;
  height: 20px;
  background: url(/images/icon/20/error/fill.svg) no-repeat center;
`;

export const ProgressBarWrapper = styled.div`
  width: 76px;
  border-radius: 3px;
  background-color: var(--state-base);
`;

const fillBar = keyframes`
  from {
    width: 0%;
  }
  to {
    width: 100%;
  }
`;

export const ProgressBar = styled.div`
  width: 50%;
  height: 6px;
  border-radius: 3px;
  background-color: var(--default);
  animation: ${fillBar} 3s infinite;
`;

export const ButtonEdit = styled(ButtonRemove)`
  top: 6px;
  left: 6px;
  &::before {
    content: '';
    width: 24px;
    height: 24px;
    background: url(/images/icon/24/edit/edit-white-bg.svg) no-repeat center;
    position: absolute;
  }
`;

export const LabelTitleWrapper = styled.div`
  display: flex;
  gap: 8px;
  justify-content: space-between;
`;

export const DownloadAll = styled.div`
  display: flex;
  gap: 4px;
  cursor: pointer;

  span {
    font-size: 14px;
    line-height: 150%;
    color: #003a9b;
  }

  img {
    width: 16px;
    height: 16px;
  }
`;
