import React from 'react';
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { useIsMobile } from 'hooks';
import PropTypes from 'prop-types';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import V2CustomButton from '../custom-button';
import styled from 'styled-components';

const CssDialogContent = styled(DialogContent)`
  > div {
    padding-top: 10px;
  }
`;
const defaultSize = 'small';
const defaultSx = { width: 250, background: 'white' };
const defaultSxMax = { width: 500, background: 'white' };
const defaultLimit = 100;

const propTypes = {
  openModal: PropTypes.bool,
  onClose: PropTypes.func,
  handleDefaultModal: PropTypes.func,
  onConfirm: PropTypes.func,
  dialogContent: PropTypes.element,
  title: PropTypes.string,
  contentButton: PropTypes.string
};

const V2DialogFilter = props => {
  const {
    openModal,
    onClose,
    handleDefaultModal,
    dialogContent,
    title,
    onConfirm,
    contentButton
  } = props;
  const isMobile = useIsMobile();
  return (
    <Dialog
      fullWidth={isMobile ? false : true}
      fullScreen={isMobile ? true : false}
      scroll="body"
      open={openModal}
      onClose={onClose}
    >
      <Stack p="0 16px 0 16px">
        <DialogTitle sx={{ padding: '8px 16px 0 16px' }}>
          <Stack
            spacing={2}
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            {isMobile ? (
              <ArrowBackIosIcon onClick={onClose} sx={{ cursor: 'pointer' }} />
            ) : (
              <div></div>
            )}
            <Typography
              variant="h6"
              fontWeight="bold"
              sx={{ padding: '6px 8px' }}
            >
              {title ? title : 'Bộ lọc'}
            </Typography>

            <Typography
              component="span"
              variant="subtitle1"
              onClick={handleDefaultModal}
              fontSize="16px"
              sx={{
                color: '#ff641e',
                cursor: 'pointer'
              }}
            >
              Xóa bộ lọc
            </Typography>
          </Stack>
        </DialogTitle>

        <CssDialogContent>{dialogContent}</CssDialogContent>

        <DialogActions sx={{ justifyContent: 'center' }}>
          <V2CustomButton
            content={contentButton ? contentButton : 'Áp dụng'}
            width={!isMobile ? defaultSxMax.width : defaultSx.width}
            onClick={onConfirm}
            sx={{ borderRadius: '24px' }}
          />
        </DialogActions>
      </Stack>
    </Dialog>
  );
};
V2DialogFilter.propTypes = propTypes;
export { V2DialogFilter };
