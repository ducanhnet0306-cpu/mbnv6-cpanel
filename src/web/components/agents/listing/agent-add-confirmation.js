import {
  Button,
  Dialog,
  DialogActions,
  DialogTitle,
  TextField
} from '@mui/material';
import PropTypes from 'prop-types';
import { useState } from 'react';
import { phonePattern } from 'utils';
import { resources } from 'resources';

const propTypes = {
  open: PropTypes.bool,
  title: PropTypes.string,
  onConfirm: PropTypes.func,
  onCancel: PropTypes.func,
  data: PropTypes.any
};

const defaultProps = {
  open: false,
  onConfirm: () => void 0,
  onCancel: () => void 0
};

const AddAgentConfirmation = ({ open, title, data, onConfirm, onCancel }) => {
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');

  const handleChange = e => {
    setPhone(e.target.value);
  };
  const clickCheckHandler = () => {
    if (phonePattern.test(phone)) {
      setPhoneError('');
      onConfirm(data, phone);
    } else {
      setPhoneError(resources.common.phoneIsInvalidLength);
    }
  };

  return (
    <Dialog open={open}>
      <DialogTitle>{title}</DialogTitle>
      <DialogActions>
        <TextField
          placeholder="Nhập số điện thoại để gửi lời mời"
          error={phoneError.length > 0}
          helperText={phoneError}
          onChange={handleChange}
        />
      </DialogActions>
      <DialogActions>
        <Button onClick={clickCheckHandler}>Thực hiện</Button>
        <Button onClick={onCancel}>Bỏ qua</Button>
      </DialogActions>
    </Dialog>
  );
};

AddAgentConfirmation.propTypes = propTypes;
AddAgentConfirmation.defaultProps = defaultProps;

export { AddAgentConfirmation };
