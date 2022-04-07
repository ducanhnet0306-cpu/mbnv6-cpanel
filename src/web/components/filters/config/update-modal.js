import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Checkbox,
  FormControlLabel,
  TextField
} from '@mui/material';
import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';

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
    <Dialog open={open}>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <DialogContentText id="alert-dialog-description">
          Chuyên mục: {data.name}
        </DialogContentText>
        <DialogContentText id="alert-dialog-description">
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
        <DialogContentText>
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
          />
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button variant="contained" onClick={onHandleClick}>
          Cập nhật
        </Button>
        <Button color="warning" variant="contained" onClick={onCancel}>
          Hủy
        </Button>
      </DialogActions>
    </Dialog>
  );
};

UpdateModal.propTypes = propTypes;
UpdateModal.defaultProps = defaultProps;

export { UpdateModal };
