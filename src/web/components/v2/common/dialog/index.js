import React from 'react';
import PropTypes from 'prop-types';
import {
  WrapperDialog,
  WrapperDialogActions,
  WrapperDialogContent,
  WrapperDialogTitle
} from './style';
import { V2IconButton } from '../icon-button';
import CloseIcon from '@mui/icons-material/Close';
import V2CustomButton from '../custom-button';
import { useIsMobile } from 'hooks';

const V2Dialog = ({
  open,
  setModal,
  typeScroll,
  radius,
  actionStyles,
  renderAction,
  maxWidth,
  width,
  title,
  renderTitle,
  titleStyle,
  nonActionButton,
  contentFooterButton,
  padding,
  renderContent,
  onClick,
  heightFooterButton,
  theme,
  fullScreen,
  height,
  loadingButton,
  cssContent
}) => {
  const isMobile = useIsMobile();

  const handleClose = () => {
    setModal(!open);
  };

  const renderDialogTitle = () => {
    return (
      <WrapperDialogTitle titlestyle={titleStyle} padding={padding}>
        <div className="title-content">
          {title ? (
            <>
              <h2 className="title">{title}</h2>
              <div className="btn-close">
                <V2IconButton
                  icon={<CloseIcon />}
                  size="24"
                  colorIcon="#000000"
                  onClick={handleClose}
                />
              </div>
            </>
          ) : (
            renderTitle
          )}
        </div>
      </WrapperDialogTitle>
    );
  };

  const renderDialogAction = () => {
    return (
      <WrapperDialogActions
        actionstyles={actionStyles}
        nonactionbutton={nonActionButton ? 'nondialogbutton' : undefined}
        padding={padding}
      >
        {contentFooterButton ? (
          <div className="button-content">
            <V2CustomButton
              content={contentFooterButton}
              sx={{ width: '100%' }}
              onClick={onClick}
              height={heightFooterButton}
              theme={theme}
              loading={loadingButton}
            />
          </div>
        ) : (
          renderAction
        )}
      </WrapperDialogActions>
    );
  };

  const renderDialogContent = () => {
    return (
      <WrapperDialogContent padding={padding} cssContent={cssContent}>
        {renderContent}
      </WrapperDialogContent>
    );
  };

  return (
    <WrapperDialog
      open={open}
      onClose={handleClose}
      scroll={typeScroll}
      radius={radius}
      fullWidth={isMobile ? false : true}
      fullScreen={fullScreen}
      maxWidth={maxWidth}
      width={width}
      height={height}
    >
      {/* DialogTitle */}
      {renderDialogTitle()}
      {/* DialogContent */}
      {renderDialogContent()}
      {/* DialogAction */}
      {renderAction || contentFooterButton ? renderDialogAction() : <></>}
      <></>
    </WrapperDialog>
  );
};

V2Dialog.propTypes = {
  open: PropTypes.bool,
  setModal: PropTypes.func,
  /* paper or body */
  typeScroll: PropTypes.string,
  radius: PropTypes.string,
  /* DialogAction - style custom ex: {'justify-content': 'flex-start'} */
  actionStyles: PropTypes.string,
  renderAction: PropTypes.element,
  /* xs sm md lg xl */
  maxWidth: PropTypes.string,
  width: PropTypes.string,
  title: PropTypes.string,
  /* DialogTitle */
  /* content Title - style */
  renderTitle: PropTypes.element,
  titleStyle: PropTypes.object,
  /* hidden action footer - default display*/
  nonActionButton: PropTypes.bool,
  contentFooterButton: PropTypes.string,
  /* padding for Title + Body + Footer */
  padding: PropTypes.string,
  /* DialogContent */
  renderContent: PropTypes.element,
  onClick: PropTypes.func,
  heightFooterButton: PropTypes.number,
  fullScreen: PropTypes.bool,
  height: PropTypes.string,
  loadingButton: PropTypes.bool,
  cssContent: PropTypes.string
};

V2Dialog.defaultProps = {
  open: false,
  setModal: () => void 0,
  typeScroll: 'body',
  maxWidth: 'sm',
  nonActionButton: false,
  onClick: () => void 0,
  heightFooterButton: 40,
  fullScreen: false,
  loadingButton: false,
  cssContent: ''
};

export default V2Dialog;
