import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Checkbox,
  FormControlLabel,
  TextField,
  FormHelperText
} from '@mui/material';
import PropTypes from 'prop-types';
import { useState, useEffect } from 'react';
import { DatePicker } from '@mui/lab';

const propTypes = {
  open: PropTypes.bool,
  title: PropTypes.string,
  onConfirm: PropTypes.func,
  onCancel: PropTypes.func,
  data: PropTypes.any,
  phoneNumber: PropTypes.string,
  agentName: PropTypes.string,
  commissionTypes: PropTypes.array,
  reviewed_date: PropTypes.instanceOf(Date)
};

const defaultProps = {
  open: false,
  onConfirm: () => void 0,
  onCancel: () => void 0
};

const maxDate = new Date();

const CommissionAgentConfirmation = ({
  open,
  title,
  onConfirm,
  onCancel,
  data,
  phoneNumber,
  agentName,
  commissionTypes,
  reviewed_date
}) => {
  const [commissionTypesId, setCommissionTypesId] = useState(0);
  const [isReview, setIsReview] = useState(true);
  const [isReviewDate, setIsReviewDate] = useState(maxDate);
  const [commissionError, setCommissionError] = useState('');

  useEffect(() => {
    setIsReviewDate(reviewed_date);
  }, [reviewed_date]);

  let commisstionTypeItems = commissionTypes || [];

  if (!isReviewDate) {
    setIsReviewDate(maxDate);
  }

  const clickCheckHandler = () => {
    if (commissionTypesId) {
      setCommissionError('');
      onConfirm(data, commissionTypesId, isReview, isReviewDate);
    } else {
      setCommissionError('Bạn cần chọn hình thức nhận hoa hồng');
    }
  };

  return (
    <Dialog open={open}>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <DialogContentText>Tên đại lý:{agentName}</DialogContentText>
      </DialogContent>
      <DialogContent>
        <DialogContentText>Số điện thoại:{phoneNumber}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <FormControl fullWidth error={commissionError.length > 0}>
          <InputLabel id="commission-types-label">
            Hình thức nhận hoa hồng
          </InputLabel>
          <Select
            labelId="commission-types-label"
            id="commission-type-select"
            value={commissionTypesId}
            label="Hình thức nhận hoa hồng"
            onChange={e => setCommissionTypesId(e.target.value)}
          >
            {commisstionTypeItems.map(option => (
              <MenuItem key={option.id} value={option.id}>
                {option.name}
              </MenuItem>
            ))}
          </Select>
          {commissionError.length > 0 && (
            <FormHelperText>{commissionError}</FormHelperText>
          )}
        </FormControl>
      </DialogActions>
      <DialogContent>
        <DialogContentText>
          <FormControlLabel
            control={
              <Checkbox
                checked={isReview}
                onChange={e => setIsReview(e.target.checked)}
                inputProps={{ 'aria-label': 'controlled' }}
                sx={{ width: 50 }}
              />
            }
            label="Kích hoạt"
          />
        </DialogContentText>
      </DialogContent>
      <DialogContent>
        <DatePicker
          label="Ngày xét duyệt"
          value={isReviewDate}
          onChange={e => {
            setIsReviewDate(e);
          }}
          maxDate={maxDate}
          renderInput={params => <TextField {...params} />}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={clickCheckHandler}>Xác nhận</Button>
        <Button onClick={onCancel}>Hủy</Button>
      </DialogActions>
    </Dialog>
  );
};

CommissionAgentConfirmation.propTypes = propTypes;
CommissionAgentConfirmation.defaultProps = defaultProps;

export { CommissionAgentConfirmation };
