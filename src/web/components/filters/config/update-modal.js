import { Close } from '@mui/icons-material';
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Checkbox,
  FormControlLabel,
  TextField
} from '@mui/material';
import { CustomButton } from 'components/common';
import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';

const defaultSize = 'small';
const defaultSx = { width: 250 };

const propTypes = {
  open: PropTypes.bool,
  title: PropTypes.string,
  content: PropTypes.string,
  onConfirm: PropTypes.func,
  onCancel: PropTypes.func,
  /** data sẽ được gửi kèm trong `onConfirm` callback. */
  data: PropTypes.object
};

const defaultProps = {
  open: false,
  onConfirm: () => void 0,
  onCancel: () => void 0
};

const UpdateModal = ({ open, title, onConfirm, onCancel, data }) => {
  const [input, setInput] = useState({
    is_web: false,
    is_app: false,
    sort: 0
  });

  useEffect(() => {
    setInput({ ...data });
  }, [data]);

  const onInputChange = e => {
    const target = e.target;
    const value = target.type === 'checkbox' ? target.checked : target.value;
    const name = target.name;

    setInput({ ...input, [name]: value });
  };

  const onHandleClick = () => {
    onConfirm({ ...input });
  };

  return (
    <Dialog open={open} onClose={onCancel}>
      <DialogTitle sx={{ m: 0, p: 2 }}>
        <h3>{title}</h3>
        <Close
          sx={{ position: 'absolute', right: 20, top: 20 }}
          onClick={onCancel}
        />
      </DialogTitle>
      <DialogContent>
        <DialogContentText id="alert-dialog-description">
          Chuyên mục: {data.name}
        </DialogContentText>
        <DialogContentText id="alert-dialog-description" sx={{ pb: 2 }}>
          Tên trường dữ liệu: {data.field_name}
        </DialogContentText>
        <DialogContentText>
          <FormControlLabel
            control={
              <Checkbox
                name="is_web"
                checked={input.is_web}
                onChange={onInputChange}
              />
            }
            label="Web"
          />
        </DialogContentText>
        <DialogContentText sx={{ pb: 2 }}>
          <FormControlLabel
            control={
              <Checkbox
                name="is_app"
                checked={input.is_app}
                onChange={onInputChange}
              />
            }
            label="App"
          />
        </DialogContentText>
        <DialogContentText>
          <TextField
            name="sort"
            placeholder="Sắp xếp"
            label="Sắp xếp"
            value={input.sort}
            type="number"
            onChange={onInputChange}
            size={defaultSize}
            sx={defaultSx}
          />
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', pb: 2 }}>
        <CustomButton
          content="Cập nhật"
          theme="buttonUpdateSm"
          onClick={onHandleClick}
        />
        <CustomButton content="Hủy" theme="buttonCancelSm" onClick={onCancel} />
      </DialogActions>
    </Dialog>
  );
};

UpdateModal.propTypes = propTypes;
UpdateModal.defaultProps = defaultProps;

export { UpdateModal };
