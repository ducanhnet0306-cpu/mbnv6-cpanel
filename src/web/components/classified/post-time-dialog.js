import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack
} from '@mui/material';
import { CustomButton, SelectFilter } from 'components/common';
import { useEffect, useState } from 'react';
import { genHourOptions, genIncreamentDropdownData } from 'utils';

const defaultSx = { width: 100 };
const defaultSize = 'small';

const hours = genHourOptions(true);
const minutes = genIncreamentDropdownData(60);

const PostTimeDialog = ({
  open,
  classified,
  onConfirmChangePostTime,
  onClose
}) => {
  const [postTimeValue, setPostTimeValue] = useState({ hour: '', minute: '' });

  useEffect(() => {
    if (classified) {
      let [hour, minute] = classified.up_schedule_display.split(':');
      setPostTimeValue({ hour, minute });
    }
  }, [classified]);

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>Thay đổi thời điểm UP</DialogTitle>
      <DialogContent>
        <Stack direction="row" spacing={2} alignItems="center">
          <h5>Thời điểm UP:</h5>
          <SelectFilter
            value={postTimeValue.hour}
            onChange={v => setPostTimeValue({ ...postTimeValue, hour: v })}
            dataSource={hours}
            sx={defaultSx}
            size={defaultSize}
          />
          <p>:</p>
          <SelectFilter
            value={postTimeValue.minute}
            onChange={v => setPostTimeValue({ ...postTimeValue, minute: v })}
            dataSource={minutes}
            sx={defaultSx}
            size={defaultSize}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <CustomButton
          content="Lưu thay đổi"
          onClick={() => onConfirmChangePostTime(classified.id, postTimeValue)}
        />
        <CustomButton content="Đóng" onClick={onClose} />
      </DialogActions>
    </Dialog>
  );
};

export { PostTimeDialog };
