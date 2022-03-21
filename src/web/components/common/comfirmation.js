import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle
} from '@mui/material';
import PropTypes from 'prop-types';

const propTypes = {
  open: PropTypes.bool,
  title: PropTypes.string,
  content: PropTypes.string,
  onConfirm: PropTypes.func,
  onCancel: PropTypes.func,
  /** data sẽ được gửi kèm trong `onConfirm` callback. */
  data: PropTypes.any
};

const defaultProps = {
  open: false,
  onConfirm: () => void 0,
  onCancel: () => void 0
};

const Confirmation = ({ open, title, content, onConfirm, onCancel, data }) => {
  return (
    <Dialog open={open}>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <DialogContentText id="alert-dialog-description">
          {content}
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => onConfirm(data)}>Xác nhận</Button>
        <Button onClick={onCancel}>Hủy</Button>
      </DialogActions>
    </Dialog>
  );
};

Confirmation.propTypes = propTypes;
Confirmation.defaultProps = defaultProps;

export { Confirmation };
