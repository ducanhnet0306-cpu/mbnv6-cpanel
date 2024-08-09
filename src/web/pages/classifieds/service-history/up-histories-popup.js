import {
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs
} from '@mui/material';
import { useIsMobile } from 'hooks';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { classifiedAction } from 'redux/actions';
import CloseIcon from '@mui/icons-material/Close';

const UpTable = ({ rows }) => {
  if (!rows || rows.length === 0) {
    return (
      <div style={{ textAlign: 'center' }}>
        <img src="/images/not-found.png" alt="not-found" />
        <p>Không có lượt đẩy tin nào</p>
      </div>
    );
  }

  return (
    <TableContainer component={Paper} sx={{ margin: '16px 0' }}>
      <Table aria-label="simple table">
        <TableHead>
          <TableRow>
            <TableCell sx={{ fontWeight: 'bold' }} align="center">
              Thời gian
            </TableCell>
            <TableCell sx={{ fontWeight: 'bold' }} align="center">
              Ngày
            </TableCell>
            <TableCell sx={{ fontWeight: 'bold' }} align="center">
              Loại dịch vụ
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row, index) => (
            <TableRow key={index}>
              <TableCell component="th" scope="row" align="center">
                {row.up_time}
              </TableCell>
              <TableCell component="th" scope="row" align="center">
                {row.up_date}
              </TableCell>
              <TableCell component="th" scope="row" align="center">
                {row.service_name}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

const UpHistoriesPopup = ({ id, onClose }) => {
  const dispatch = useDispatch();

  const { upHistories } = useSelector(s => s.classified);

  const [activeTab, setActiveTab] = useState(0);

  const isMobile = useIsMobile();

  useEffect(() => {
    if (id > 0) {
      dispatch(classifiedAction.getUpHistories.request({ id }));
    }
  }, [id]);

  const { completed, error, waiting } = upHistories;

  const onChangTab = (e, index) => setActiveTab(index);

  return (
    <Dialog open maxWidth="lg" fullScreen={isMobile} onBackdropClick={onClose}>
      <DialogTitle sx={{ textAlign: 'center' }}>Lịch đẩy tin</DialogTitle>
      <IconButton
        aria-label="close"
        onClick={onClose}
        sx={{
          position: 'absolute',
          right: 8,
          top: 8,
          color: theme => theme.palette.grey[500]
        }}
      >
        <CloseIcon />
      </IconButton>

      <DialogContent
        sx={{
          minHeight: 390,
          minWidth: isMobile ? 360 : 650,
          padding: '20px 8px',
          position: 'relative'
        }}
      >
        <Tabs
          value={activeTab}
          onChange={onChangTab}
          sx={{
            '& .MuiTabs-flexContainer': { justifyContent: 'space-around' }
          }}
        >
          <Tab
            id={'tab1'}
            label={
              <div>
                <span>Lịch chờ đẩy </span>
                {waiting?.length > 0 && (
                  <Chip label={waiting.length} color="error" size="small" />
                )}
              </div>
            }
          />

          <Tab id={'tab2'} label="Lịch đã đẩy" />

          <Tab id={'tab3'} label="Đã hủy" />
        </Tabs>

        {activeTab === 0 && <UpTable rows={waiting} />}
        {activeTab === 1 && <UpTable rows={completed} />}
        {activeTab === 2 && <UpTable rows={error} />}

        <p
          style={{
            fontSize: '12px',
            color: 'rgb(100, 100, 109)',
            position: 'absolute',
            bottom: '12px'
          }}
        >
          * Lịch sử chỉ ghi nhận 30 ngày gần nhất
        </p>
      </DialogContent>
    </Dialog>
  );
};

export default UpHistoriesPopup;
