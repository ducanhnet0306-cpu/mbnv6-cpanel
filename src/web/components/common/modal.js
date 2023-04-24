import PropTypes from 'prop-types';
import { useEffect, useRef } from 'react';
import styled from 'styled-components';
import { bodyOverflow } from 'utils';
import { device } from 'styles/break-points';

const timeOpenClose = 0.1; // second

Modal.propTypes = {
  isVisible: PropTypes.bool,
  renderHeader: PropTypes.func,
  renderContent: PropTypes.func,
  renderFooter: PropTypes.func,
  isShowButtonClose: PropTypes.bool,
  cssBody: PropTypes.string,
  onClose: PropTypes.func,
  onOverlayClick: PropTypes.func,
  onButtonCloseClick: PropTypes.func,
  isShowBorderHeader: PropTypes.bool,
  useModal: PropTypes.bool
};

Modal.defaultProps = {
  isVisible: false,
  renderHeader: null,
  renderContent: null,
  renderFooter: null,
  isShowButtonClose: false,
  cssBody: `
  ${device.down.sm`
    max-width: 320px;
  `}
  max-width: 800px;
`,
  onClose: null,
  onOverlayClick: null,
  onButtonCloseClick: null,
  isShowBorderHeader: false,
  useModal: true
};

// modal basic START
const ModalBackdrop = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  z-index: 280;
  width: 100%;
  height: 100%;
  background-color: #000;
  visibility: ${props => (props.isVisible ? 'visible' : 'hidden')};
  opacity: ${props => (props.isVisible ? '0.5' : '0')};
  transition: ${timeOpenClose}s linear;
`;
const ModalWrapper = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  z-index: 300;
  visibility: ${props => (props.isVisible ? 'visible' : 'hidden')};
  opacity: ${props => (props.isVisible ? '1' : '0')};
  width: 100%;
  height: 100%;
  overflow-x: hidden;
  overflow-y: auto;
  outline: 0;
  transition: ${timeOpenClose}s linear;
`;
const modalDialogFullMobile = `
  ${device.down.lg`
    width: 100%;
    max-width: 100%;
    margin: 0 auto;
    min-height: 100%;
  `}
`;

const ModalDialog = styled.div`
  transform: none;
  transition: transform 0.3s ease-out;
  position: relative;
  width: auto;
  pointer-events: none;
  margin: 60px auto;
  max-width: calc(100% - 32px);
  display: flex;
  align-items: center;
  min-height: calc(100% - 120px);
  ${props => (props.cssBody ??= null)}
  ${device.down.md`
    margin: 16px auto;
    min-height: calc(100% - 32px);
  `};
  ${props => (props.mobileFull ? modalDialogFullMobile : null)}
`;

const modalDialogFullContent = `
  ${device.down.lg`
    min-height: 100vh;
  `}
`;

const ModalContent = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  pointer-events: auto;
  background-color: #fff;
  background-clip: padding-box;
  ${device.up.lg`
    border-radius: 16px;
  `}
  outline: 0;
  ${props =>
    props.mobileFull ? modalDialogFullContent : `border-radius: 16px;`}
`;

const ModalBackButton = styled.button`
  display: none;
  background: url('/icons/arrow-left.svg') left no-repeat;
  width: 45px;
  height: 40px;
  cursor: pointer;
  border-radius: 100%;
  ${device.down.lg`
    display: block;
  `}
`;

const ModalCloseButton = styled.button`
  display: ${props => (props.isShowButtonClose ? 'block' : 'none')};
  text-decoration: none;
  background-color: transparent;
  border: none;
  outline: none;
  color: black;
  cursor: pointer;
  font-size: 32px;
  font-size: 2rem;
  &:hover {
    color: #e4530f;
    -webkit-transition: color 0.2s linear;
    transition: color 0.2s linear;
  }
`;
// modal basic END

// Modal body START
const ModalBody = styled.div`
  padding: 16px 16px 10px 16px;
`;
const ModalHeader = styled.div`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  ${props =>
    props.isShowBorderHeader
      ? 'border-bottom: 1px solid var(--cement-lighter);'
      : ''};
  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    font-weight: bold;
    width: 100%;
    text-align: center;
    text-overflow: ellipsis;
    white-space: nowrap;
    overflow: hidden;
    padding: 0;
    margin: 0;
  }
`;

const ModalFooter = styled.div`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px 16px 16px 16px;
`;
// Modal body END

function Modal(props) {
  const {
    isVisible,
    renderHeader,
    renderContent,
    renderFooter,
    isShowButtonClose,
    cssBody,
    onClose,
    onOverlayClick,
    onButtonCloseClick,
    mobileFull,
    isShowBorderHeader
  } = props;

  const delayOpenRef = useRef(null);

  useEffect(() => {
    if (!isVisible) {
      if (delayOpenRef.current) {
        clearTimeout(delayOpenRef.current);
      }
      delayOpenRef.current = setTimeout(() => {
        bodyOverflow(isVisible);
      }, (timeOpenClose + 0.05) * 1000);
    } else {
      bodyOverflow(isVisible);
    }
    return () => {
      if (delayOpenRef.current) {
        clearTimeout(delayOpenRef.current);
      }
    };
  }, [isVisible]);

  const _renderHeader = () => {
    if (renderHeader) {
      return (
        <ModalHeader isShowBorderHeader={isShowBorderHeader}>
          {mobileFull && <ModalBackButton onClick={handleButtonCloseClick} />}
          {renderHeader()}
          <ModalCloseButton
            isShowButtonClose={isShowButtonClose}
            onClick={handleButtonCloseClick}
          >
            &times;
          </ModalCloseButton>
        </ModalHeader>
      );
    }
    return null;
  };

  const _renderContent = () => {
    if (renderContent) {
      return renderContent();
    }
    return null;
  };

  const _renderFooter = () => {
    if (renderFooter) {
      return <ModalFooter>{renderFooter()}</ModalFooter>;
    }
    return null;
  };

  const handleButtonCloseClick = e => {
    e.preventDefault();
    if (onButtonCloseClick) {
      if (onClose) {
        onClose();
      }
      onButtonCloseClick();
      return;
    }

    if (onClose) {
      onClose();
    }
  };

  const ModalCustome = () => {
    const handleOverlayClick = e => {
      if (
        e.target.className &&
        typeof e.target.className === 'string' &&
        e.target.className.includes('modal')
      ) {
        if (onOverlayClick) {
          if (onClose) {
            onClose();
          }
          onOverlayClick();
          return;
        }
        if (onClose) {
          onClose();
        }
      }
    };

    useEffect(() => {
      document.addEventListener('keyup', e => {
        if (isVisible && onClose) {
          if (
            (e.key !== undefined && e.key === 'Escape') ||
            (e.keyCode !== undefined && e.keyCode === 27)
          ) {
            onClose();
          }
        }
      });
      return () => {
        document.removeEventListener('keyup', () => {});
      };
    }, [isVisible, onClose]);
    return (
      <>
        <ModalBackdrop isVisible={isVisible} />
        <ModalWrapper
          isVisible={isVisible}
          onClick={handleOverlayClick}
          className="modal"
        >
          <ModalDialog cssBody={cssBody} mobileFull={mobileFull}>
            <ModalContent mobileFull={mobileFull}>
              {_renderHeader()}
              <ModalBody>{_renderContent()}</ModalBody>
              {_renderFooter()}
            </ModalContent>
          </ModalDialog>
        </ModalWrapper>
      </>
    );
  };

  return ModalCustome();
}

export { Modal };
