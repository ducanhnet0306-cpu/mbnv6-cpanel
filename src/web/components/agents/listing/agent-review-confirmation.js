import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
  FormControlLabel,
  Checkbox
} from '@mui/material';
import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';
import { DatePicker } from '@mui/lab';

const propTypes = {
  open: PropTypes.bool,
  title: PropTypes.string,
  content: PropTypes.string,
  onConfirm: PropTypes.func,
  onCancel: PropTypes.func,
  data: PropTypes.object
};

const defaultProps = {
  open: false,
  onConfirm: () => void 0,
  onCancel: () => void 0
};

const maxDate = new Date();

const ReviewAgentConfirmation = ({
  open,
  title,
  onConfirm,
  data,
  onCancel
}) => {
  const [isReview, setIsReview] = useState(true);
  const [isReviewDate, setIsReviewDate] = useState(null);

  useEffect(() => {
    setIsReviewDate(data.reviewDate);
  }, [data.reviewDate]);

  const handleChange = e => {
    setIsReview(e.target.checked);
  };

  if (!isReviewDate) {
    setIsReviewDate(maxDate);
  }

  return (
    <Dialog open={open}>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <DialogContentText>Tên đại lý:{data.agentName}</DialogContentText>
      </DialogContent>
      <DialogContent>
        <DialogContentText>Số điện thoại:{data.phoneNumber}</DialogContentText>
      </DialogContent>
      <DialogContent>
        <DialogContentText>
          <FormControlLabel
            control={
              <Checkbox
                checked={isReview}
                onChange={handleChange}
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
          onChange={newValue => {
            setIsReviewDate(newValue);
          }}
          maxDate={maxDate}
          renderInput={params => <TextField {...params} />}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={() => onConfirm(data.id, isReview, isReviewDate)}>
          Xác nhận
        </Button>
        <Button onClick={onCancel}>Bỏ qua</Button>
      </DialogActions>
    </Dialog>
  );
};

ReviewAgentConfirmation.propTypes = propTypes;
ReviewAgentConfirmation.defaultProps = defaultProps;

export { ReviewAgentConfirmation };
