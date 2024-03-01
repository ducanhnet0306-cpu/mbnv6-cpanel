import React from 'react';
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography
} from '@mui/material';
import { useIsMobile } from 'hooks';
import PropTypes from 'prop-types';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import styled from 'styled-components';

const CssDialogContent = styled(DialogContent)`
  > div {
    padding-top: 10px;
  }
`;
const CssDialog = styled(Dialog)`
  .MuiPaper-root {
    border-radius: 20px;
  }
`;

const propTypes = {
  openModal: PropTypes.bool,
  onClose: PropTypes.func,
  handleDefaultModal: PropTypes.func,
  onConfirm: PropTypes.func,
  dialogContent: PropTypes.element,
  title: PropTypes.string,
  contentButton: PropTypes.string,
  dialogActions: PropTypes.func
};

const V2DialogFilter = props => {
  const {
    openModal,
    onClose,
    handleDefaultModal,
    dialogContent,
    title,
    onConfirm,
    contentButton,
    dialogActions
  } = props;
  const isMobile = useIsMobile();
  return (
    <CssDialog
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

        <DialogActions sx={{ justifyContent: 'center', padding: '10px 0' }}>
          {dialogActions}
        </DialogActions>
      </Stack>
    </CssDialog>
  );
};
V2DialogFilter.propTypes = propTypes;
export { V2DialogFilter };
