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

const UpdateConfirmation = ({ open, title, onConfirm, onCancel, data }) => {
  const [web, setWeb] = useState(false);
  const [app, setApp] = useState(false);
  const [id, setId] = useState(data.id);
  const [sort, setSort] = useState(0);

  const handleChange = e => {
    setSort(e.target.value);
  };

  useEffect(() => {
    setId(data.id);
  }, [data.id]);

  const updateItems = { id, web, app, sort };

  const onClickCancel = () => {
    setWeb(false);
    setApp(false);
    setSort(0);
    onCancel();
  };

  const onHandleClick = () => {
    setWeb(false);
    setApp(false);
    setSort(0);
    onConfirm(updateItems);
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
                checked={web}
                onChange={e => setWeb(e.target.checked)}
                inputProps={{ 'aria-label': 'controlled' }}
                sx={{ width: 50 }}
              />
            }
            label="Web"
          />
        </DialogContentText>
        <DialogContentText>
          <FormControlLabel
            control={
              <Checkbox
                checked={app}
                onChange={e => setApp(e.target.checked)}
                inputProps={{ 'aria-label': 'controlled' }}
                sx={{ width: 50 }}
              />
            }
            label="App"
          />
        </DialogContentText>
        <DialogContentText>
          <TextField
            placeholder="Sắp xếp"
            label="Sắp xếp"
            value={sort}
            type="number"
            onChange={handleChange}
          />
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button variant="contained" onClick={onHandleClick}>
          Cập nhật
        </Button>
        <Button color="warning" variant="contained" onClick={onClickCancel}>
          Hủy
        </Button>
      </DialogActions>
    </Dialog>
  );
};

UpdateConfirmation.propTypes = propTypes;
UpdateConfirmation.defaultProps = defaultProps;

export { UpdateConfirmation };
