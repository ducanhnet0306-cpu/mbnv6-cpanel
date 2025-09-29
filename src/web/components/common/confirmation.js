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
  content: PropTypes.any,
  onConfirm: PropTypes.func,
  onCancel: PropTypes.func,
  /** data sẽ được gửi kèm trong `onConfirm` callback. */
  data: PropTypes.any
};

const defaultProps = {
  open: false,
  onConfirm: () => void 0,
  onCancel: () => void 0,
  okTitle: 'Xác nhận',
  cancelTitle: 'Hủy'
};

const Confirmation = ({
  open,
  title,
  content,
  onConfirm,
  onCancel,
  data,
  okTitle,
  cancelTitle,
  autoClose = true
}) => {
  const contentOnlyString = typeof content === 'string';

  return (
    <Dialog open={open} onClose={autoClose ? onCancel : () => void 0}>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent dividers={!contentOnlyString}>
        {contentOnlyString ? (
          <DialogContentText id="alert-dialog-description">
            {content}
          </DialogContentText>
        ) : (
          content
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={() => onConfirm(data)}>{okTitle}</Button>
        <Button onClick={onCancel}>{cancelTitle}</Button>
      </DialogActions>
    </Dialog>
  );
};

Confirmation.propTypes = propTypes;
Confirmation.defaultProps = defaultProps;

export { Confirmation };
