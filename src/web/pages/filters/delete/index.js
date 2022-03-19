import { Paper, Stack } from '@mui/material';
import { Button } from '@mui/material';
const DeleteFilter = props => {
  return (
    <Paper style={{ padding: 4, textAlign: 'center', width: 400, height: 120 }}>
      <Stack spacing={4}>
        <h2>Xóa bộ lọc {props.code}</h2>
        <Stack direction="row" spacing={4}>
          <Button variant="contained" fullWidth onClick={() => props.onClose()}>
            Hủy
          </Button>
          <Button variant="contained" fullWidth onClick={() => props.onClick()}>
            Xác nhận
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
};

export default DeleteFilter;
