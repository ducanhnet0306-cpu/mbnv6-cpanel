import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField
} from '@mui/material';
import PropTypes from 'prop-types';
import { useState } from 'react';

const propTypes = {
  open: PropTypes.bool,
  title: PropTypes.string,
  content: PropTypes.string,
  onConfirm: PropTypes.func,
  onCancel: PropTypes.func,
  data: PropTypes.any,
  phoneNumber: PropTypes.string,
  agentName: PropTypes.string
};

const defaultProps = {
  open: false,
  onConfirm: () => void 0,
  onCancel: () => void 0
};

const RemoveAgentConfirmation = ({
  open,
  title,
  content,
  onConfirm,
  onCancel,
  data,
  phoneNumber,
  agentName
}) => {
  const [confirmPhoneNumber, setConfirmPhoneNumber] = useState('');

  const handleChange = e => {
    setConfirmPhoneNumber(e.target.value);
  };

  return (
    <Dialog open={open}>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <DialogContentText id="alert-dialog-description">
          {content}
        </DialogContentText>
      </DialogContent>
      <DialogContent>
        <DialogContentText>Tên đại lý:{agentName}</DialogContentText>
      </DialogContent>
      <DialogContent>
        <DialogContentText>Số điện thoại:{phoneNumber}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <TextField
          placeholder="Xác nhận số điện thoại"
          onChange={handleChange}
        />
      </DialogActions>
      <DialogActions>
        <Button
          onClick={() => onConfirm(data)}
          disabled={
            confirmPhoneNumber == phoneNumber || phoneNumber == null
              ? false
              : true
          }
        >
          Xác nhận
        </Button>
        <Button onClick={onCancel}>Hủy</Button>
      </DialogActions>
    </Dialog>
  );
};

RemoveAgentConfirmation.propTypes = propTypes;
RemoveAgentConfirmation.defaultProps = defaultProps;

export { RemoveAgentConfirmation };
