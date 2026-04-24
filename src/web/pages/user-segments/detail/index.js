import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import { BackdropLoading } from 'components/common/backdrop-loading';
import { BreadCrumb, Page } from 'components/layout/common';
import { parse } from 'query-string';
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import {
  classifiedAction,
  invoiceAction,
  transAction,
  userSegmentsAction
} from 'redux/actions';
import ClassifiedHistoryTab from 'components/user-segments/classified-history-tab';
import TransactionHistoryTab from 'components/user-segments/transaction-history-tab';
import InvoiceHistoryTab from 'components/user-segments/invoice-history-tab';
import { formatOnlyNumber } from 'utils';

const BC_data = [
  { uri: '/user-segments', label: 'Danh sách khách hàng' },
  { label: 'Thông tin khách hàng' }
];

const statusColors = {
  // legacy codes
  open: 'warning',
  in_progress: 'info',
  close: 'success',
  pending: 'error',
  // API codes
  new: 'warning',
  processing: 'info',
  closed: 'success',
  resolved: 'success'
};

const segmentColors = {
  // Champions
  Champions: '#27AE60',
  Champion: '#27AE60',
  // Loyal
  Loyal: '#2D6A9F',
  // Potential
  Potential: '#8E44AD',
  // At Risk
  'At Risk': '#E74C3C',
  'At risk': '#E74C3C',
  // New / Recent
  'New/Recent': '#F39C12',
  'New/recent': '#F39C12',
  'New / Recent': '#F39C12',
  // Lost
  Lost: '#7F8C8D',
  // Others
  Others: '#95A5A6'
};

const defaultForm = {
  ticket_type: '',
  status: '',
  channel: '',
  title: '',
  email: '',
  content: '',
  next_contact_at: ''
};

export default function UserSegmentDetailPage() {
  const dispatch = useDispatch();
  const {
    getDetail,
    getSegmentHistory,
    getTickets,
    ticketConfigures = { loading: false, data: null },
    createTicket,
    deleteTicket = { loading: false, message: { type: null, content: '' } },
    updateTicket = { loading: false, message: { type: null, content: '' } }
  } = useSelector(state => state.userSegments);

  const [segmentId, setSegmentId] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [form, setForm] = useState({ ...defaultForm });
  const [createAction, setCreateAction] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogStatus, setDialogStatus] = useState('open');
  const [dialogAction, setDialogAction] = useState([]);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [notFoundOpen, setNotFoundOpen] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const router = useRouter();
  // tabInitiatedRef[N]=true means tab N has dispatched its API once (used as loading gate)
  const tabInitiatedRef = useRef([false, false, false]);
  const {
    getTransactions: { results: trans, loading: transLoading }
  } = useSelector(state => state.trans);
  const {
    invoices: { items: invoices, loading: invoicesLoading }
  } = useSelector(state => state.invoice);
  const { getClassifieds, loading: classifiedLoading } = useSelector(
    state => state.classified
  );

  useEffect(() => {
    const { id } = parse(location.hash, { parseNumbers: true });
    if (id) {
      setSegmentId(id);
      dispatch(userSegmentsAction.getDetail.request({ id }));
      dispatch(userSegmentsAction.getSegmentHistory.request({ id }));
      dispatch(userSegmentsAction.getTickets.request({ id }));
      dispatch(userSegmentsAction.getTicketConfigures.request());
    }
  }, [dispatch]);

  // Popup khi detail rỗng sau khi đã load xong
  useEffect(() => {
    if (!getDetail.loading && segmentId && !getDetail.detail) {
      setNotFoundOpen(true);
      setCountdown(5);
    }
  }, [getDetail.loading, getDetail.detail, segmentId]);

  // Đếm ngược tự redirect
  useEffect(() => {
    if (!notFoundOpen) return;
    if (countdown <= 0) {
      router.push('/user-segments');
      return;
    }
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [notFoundOpen, countdown]);

  // Lazy-load tab 1: Lịch sử tin đăng
  useEffect(() => {
    if (activeTab !== 0 || tabInitiatedRef.current[0] || !segmentId) return;
    tabInitiatedRef.current[0] = true;
    const today = new Date().toISOString().split('T')[0];
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 3);
    dispatch(
      classifiedAction.getClassifieds.request({
        keyword: segmentId,
        keyword_type: 'userId',
        start_date: startDate.toISOString().split('T')[0],
        end_date: today,
        limit: 6,
        offset: 0,
        date_type: 'all'
      })
    );
  }, [activeTab, segmentId]);

  // Lazy-load tab 2: Lịch sử hóa đơn
  useEffect(() => {
    if (
      activeTab !== 1 ||
      tabInitiatedRef.current[1] ||
      !getDetail.detail?.phone
    )
      return;
    tabInitiatedRef.current[1] = true;
    const phone = getDetail.detail.phone;
    const today = new Date().toISOString().split('T')[0];
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 3);
    dispatch(
      invoiceAction.getInvoices.request({
        end_date: today,
        start_date: startDate.toISOString().split('T')[0],
        limit: 6,
        offset: 0,
        keyword_type: 'phone',
        keyword: phone,
        manage_by: getDetail.detail?.manage?.id,
        date_type: 'created'
      })
    );
  }, [activeTab, getDetail.detail?.phone, getDetail.detail?.manage?.id]);

  // Lazy-load tab 3: Lịch sử giao dịch
  useEffect(() => {
    if (
      activeTab !== 2 ||
      tabInitiatedRef.current[2] ||
      !getDetail.detail?.phone
    )
      return;
    tabInitiatedRef.current[2] = true;
    const phone = getDetail.detail.phone;
    const today = new Date().toISOString().split('T')[0];
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 3);
    dispatch(
      transAction.getTransactions.request({
        phone: phone,
        manage_id: getDetail.detail?.manage?.id,
        limit: 6,
        offset: 0,
        start_date: startDate.toISOString().split('T')[0],
        end_date: today,
        date_type: 'tran_date',
        keyword_type: 'phone'
      })
    );
  }, [activeTab, getDetail.detail?.phone, getDetail.detail?.manage?.id]);

  // Set form default values from config when config first loads
  useEffect(() => {
    const cfg = ticketConfigures.data;
    if (!cfg) return;
    const typeFirst = (cfg.ticket_type || [])[0]?.code || '';
    const statusFirst = (cfg.status || [])[0]?.code || '';
    const channelFirst = (cfg.channel || [])[0]?.code || '';
    setForm(prev => ({
      ...prev,
      ticket_type: prev.ticket_type || typeFirst,
      status: prev.status || statusFirst,
      channel: prev.channel || channelFirst
    }));
  }, [ticketConfigures.data]);

  useEffect(() => {
    if (createTicket.message?.content?.length > 0) {
      const { type, content } = createTicket.message;
      toast(content, { type });
      dispatch(userSegmentsAction.cleanCreateTicket());
      if (type === 'success' && segmentId) {
        dispatch(userSegmentsAction.getTickets.request({ id: segmentId }));
        const cfg = ticketConfigures.data;
        setForm({
          ...defaultForm,
          ticket_type: (cfg?.ticket_type || [])[0]?.code || '',
          status: (cfg?.status || [])[0]?.code || '',
          channel: (cfg?.channel || [])[0]?.code || ''
        });
        setCreateAction([]);
      }
    }
  }, [createTicket.message]);

  useEffect(() => {
    if (deleteTicket.message?.content?.length > 0) {
      const { type, content } = deleteTicket.message;
      toast(content, { type });
      dispatch(userSegmentsAction.cleanDeleteTicket());
      if (type === 'success' && segmentId) {
        dispatch(userSegmentsAction.getTickets.request({ id: segmentId }));
      }
    }
  }, [deleteTicket.message]);

  useEffect(() => {
    if (updateTicket.message?.content?.length > 0) {
      const { type, content } = updateTicket.message;
      toast(content, { type });
      dispatch(userSegmentsAction.cleanUpdateTicket());
      if (type === 'success' && segmentId) {
        dispatch(userSegmentsAction.getTickets.request({ id: segmentId }));
        setDialogOpen(false);
        setSelectedTicket(null);
      }
    }
  }, [updateTicket.message]);

  const handleOpenTicket = ticket => {
    setSelectedTicket(ticket);
    setDialogOpen(true);

    // Set status ngay từ list data
    const statuses = ticketConfigures.data?.status || [];
    const matchedStatus = statuses.find(s => s.code === ticket.status);
    setDialogStatus(
      matchedStatus ? ticket.status : statuses[0]?.code || ticket.status
    );

    // Pre-select hashtags ngay từ list data (ticket.hashtags = [id1, id2])
    const hashtagIds = Array.isArray(ticket.hashtags) ? ticket.hashtags : [];
    const activeCodes = (ticketConfigures.data?.hashtags || [])
      .filter(h => hashtagIds.includes(h.id))
      .map(h => h.code);
    setDialogAction(activeCodes);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedTicket(null);
  };

  const handleUpdateTicket = () => {
    const ticketId = selectedTicket?.id;
    if (!ticketId) return;
    const actionPayload = actionButtons
      .filter(btn => dialogAction.includes(btn.key))
      .map(btn => ({ id: btn.id, name: btn.name }));
    dispatch(
      userSegmentsAction.updateTicket.request({
        ticketId,
        status: dialogStatus,
        hashtags: actionPayload
      })
    );
  };

  const handleFormChange = field => e => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
  };

  const handleDeleteTicket = ticketId => {
    setPendingDeleteId(ticketId);
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!pendingDeleteId) return;
    dispatch(
      userSegmentsAction.deleteTicket.request({ ticketId: pendingDeleteId })
    );
    setDeleteConfirmOpen(false);
    setPendingDeleteId(null);
  };

  const handleCancelDelete = () => {
    setDeleteConfirmOpen(false);
    setPendingDeleteId(null);
  };

  const handleDateChange = e => {
    const { value } = e.target;
    const inputData = e.nativeEvent.data;
    if (inputData === null) {
      setForm(prev => ({ ...prev, next_contact_at: value }));
      return;
    }
    let val = value.replace(/[^0-9/]/g, '');
    if (val.length === 2 && !val.includes('/')) {
      val += '/';
    } else if (val.length === 5 && val.split('/').length === 2) {
      val += '/';
    }

    if (val.length <= 10) {
      setForm(prev => ({ ...prev, next_contact_at: val }));
    }
  };

  const handleSubmitTicket = () => {
    if (!segmentId) {
      toast('Không tìm thấy thông tin khách hàng', { type: 'error' });
      return;
    }
    if (!form.title?.trim()) {
      toast('Tiêu đề không được để trống', { type: 'error' });
      return;
    }
    if (!form.content?.trim()) {
      toast('Nội dung chăm sóc không được để trống', { type: 'error' });
      return;
    }

    let formattedDate = null;
    if (form.next_contact_at) {
      const parts = form.next_contact_at.split('/');
      if (parts.length === 3) {
        const [day, month, year] = parts;
        formattedDate = `${year}-${month}-${day}`;
      } else {
        formattedDate = form.next_contact_at;
      }
    }

    dispatch(
      userSegmentsAction.createTicket.request({
        id: segmentId,
        ...form,
        next_contact_at: formattedDate,
        ...(createAction.length > 0
          ? {
              hashtags: actionButtons
                .filter(btn => createAction.includes(btn.key))
                .map(btn => ({ id: btn.id, name: btn.name }))
            }
          : {})
      })
    );
  };

  const detail = getDetail.detail;
  const loading = getDetail.loading;
  const historyData = getSegmentHistory.data;
  const historyLoading = getSegmentHistory.loading;
  const ticketsData = getTickets.data;
  const ticketsLoading = getTickets.loading;

  // month format API: "MM/yyyy" → "T4/2026" (bỏ leading zero)
  const formatMonth = month => {
    if (!month) return '';
    const parts = month.split('/');
    if (parts.length < 2 || !parts[1]) return month;
    const [m, year] = parts;
    return `T${parseInt(m, 10)}/${year}`;
  };

  // Derived config arrays from API
  const cfg = ticketConfigures.data;
  const ticketTypes = (cfg?.ticket_type || []).map(x => ({
    label: x.name,
    value: x.code
  }));
  const ticketStatuses = (cfg?.status || []).map(x => ({
    label: x.name,
    value: x.code
  }));
  const ticketChannels = (cfg?.channel || []).map(x => ({
    label: x.name,
    value: x.code
  }));
  const actionButtons = (cfg?.hashtags || []).map(x => ({
    id: x.id,
    key: x.code,
    name: x.name
  }));
  const statusLabelMap = Object.fromEntries(
    (cfg?.status || []).map(x => [x.code, x.name])
  );

  return (
    <Page
      title="Thông tin khách hàng"
      BreadcrumbRender={<BreadCrumb options={BC_data} />}
    >
      <BackdropLoading loading={loading} />
      <Stack sx={{ p: 2 }} gap={3}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          gap={2}
          alignItems="flex-start"
        >
          {/* Left column – 40% */}
          <Stack
            gap={2}
            sx={{
              flex: { xs: '1 1 100%', md: '0 0 40%' },
              minWidth: 0,
              width: '100%'
            }}
          >
            {/* RFM Info */}
            <Box
              sx={{
                bgcolor: '#fff',
                borderRadius: 2,
                p: 3,
                border: '1px solid #e8e8e8'
              }}
            >
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                mb={2}
              >
                <Typography variant="h6" fontWeight={600}>
                  Thông tin RFM
                </Typography>
                {detail?.segment?.name && (
                  <Stack
                    direction="row"
                    alignItems="center"
                    gap={0.5}
                    sx={{
                      background:
                        segmentColors[detail.segment.name] || '#1976d2',
                      color: '#fff',
                      fontWeight: 600,
                      borderRadius: '16px',
                      px: 1.5,
                      py: 0.5,
                      fontSize: 13
                    }}
                  >
                    {detail.segment.trend === 'up' && (
                      <img
                        alt="up"
                        src="/images/icons/arrow-trending-up.svg"
                        width={16}
                        height={16}
                        style={{
                          display: 'block',
                          filter: 'brightness(0) invert(1)'
                        }}
                      />
                    )}
                    {detail.segment.trend === 'down' && (
                      <img
                        alt="down"
                        src="/images/icons/arrow-trending-down.svg"
                        width={16}
                        height={16}
                        style={{
                          display: 'block',
                          filter: 'brightness(0) invert(1)'
                        }}
                      />
                    )}
                    {detail.segment.name}
                  </Stack>
                )}
              </Stack>
              {loading ? (
                <CircularProgress size={24} />
              ) : detail ? (
                <Box component="ul" sx={{ m: 0, pl: 2.5, listStyle: 'disc' }}>
                  {[
                    { label: 'Họ tên', value: detail.full_name },
                    { label: 'SĐT', value: detail.phone },
                    { label: 'Hạng', value: detail.loyalty?.name },
                    {
                      label: 'Nhóm dự kiến',
                      value: detail.segment?.next_segment?.name,
                      valueColor:
                        segmentColors[detail.segment?.next_segment?.name]
                    },
                    { label: 'Priority', value: detail.scores?.p },
                    { label: 'Engage', value: detail.scores?.e },
                    { label: 'Recency', value: detail.scores?.r },
                    { label: 'Frequency', value: detail.scores?.f },
                    { label: 'Monetary', value: detail.scores?.m },
                    {
                      label: 'Thanh toán',
                      value: `Lần cuối: ${
                        detail.payment?.new_paid_at || ' - '
                      }; Số lần: ${detail.payment?.count || 0}; Số tiền: ${
                        formatOnlyNumber(detail.payment?.amount) || 0
                      }`
                    }
                  ].map(({ label, value, valueColor }, i) => (
                    <Box component="li" key={i} sx={{ mb: 0.25 }}>
                      <Typography
                        variant="body2"
                        component="span"
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.75
                        }}
                      >
                        <b>{label}:</b>
                        {valueColor ? (
                          <span
                            style={{
                              background: valueColor,
                              color: '#fff',
                              fontWeight: 600,
                              borderRadius: '16px',
                              padding: '2px 10px',
                              fontSize: 12,
                              display: 'inline-block'
                            }}
                          >
                            {value}
                          </span>
                        ) : (
                          value
                        )}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              ) : null}
            </Box>

            {/* Gợi ý chăm sóc */}
            <Box
              sx={{
                bgcolor: '#fff',
                borderRadius: 2,
                p: 3,
                border: '1px solid #e8e8e8'
              }}
            >
              <Typography variant="h6" fontWeight={600} mb={2}>
                Gợi ý chăm sóc
              </Typography>
              {detail?.suggestions?.length > 0 ? (
                <Stack gap={1.5}>
                  {detail.suggestions.map((s, i) => (
                    <Box
                      key={i}
                      sx={{
                        border: '1px solid #e0e0e0',
                        borderRadius: 1,
                        p: 1.5
                      }}
                    >
                      <Box
                        component="ul"
                        sx={{ m: 0, pl: 2.5, listStyle: 'disc' }}
                      >
                        {[
                          { label: 'Bộ phận đảm nhận', value: s.owner },
                          {
                            label: 'Kênh chăm sóc',
                            value: `${s.channel}${
                              s.action ? ` - ${s.action}` : ''
                            }`
                          },
                          { label: 'Hành động chính', value: s.note },
                          { label: 'Tần suất', value: s.frequency }
                        ].map(({ label, value }, j) => (
                          <Box component="li" key={j} sx={{ mb: 0.25 }}>
                            <Typography variant="body2">
                              <b>{label}:</b> {value}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    </Box>
                  ))}
                </Stack>
              ) : (
                <Typography color="text.secondary">Không có gợi ý</Typography>
              )}
            </Box>

            {/* Lịch sử thay đổi nhóm */}
            <Box
              sx={{
                bgcolor: '#fff',
                borderRadius: 2,
                p: 3,
                border: '1px solid #e8e8e8'
              }}
            >
              <Typography variant="h6" fontWeight={600} mb={2}>
                Lịch sử thay đổi nhóm
              </Typography>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ background: '#1565c0' }}>
                    <TableCell sx={{ color: '#fff', fontWeight: 600 }}>
                      Tháng
                    </TableCell>
                    <TableCell
                      sx={{
                        color: '#fff',
                        fontWeight: 600,
                        textAlign: 'center'
                      }}
                    >
                      Nhóm
                    </TableCell>
                    <TableCell
                      sx={{
                        color: '#fff',
                        fontWeight: 600,
                        textAlign: 'center'
                      }}
                    >
                      Mô tả
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {historyLoading ? (
                    <TableRow>
                      <TableCell colSpan={2} align="center">
                        <CircularProgress size={20} />
                      </TableCell>
                    </TableRow>
                  ) : historyData.length > 0 ? (
                    historyData.map((row, i) => (
                      <TableRow key={i}>
                        <TableCell>{formatMonth(row.month)}</TableCell>
                        <TableCell sx={{ textAlign: 'center' }}>
                          <span
                            style={{
                              background:
                                segmentColors[row.segment_name] || '#95A5A6',
                              color: '#fff',
                              fontWeight: 600,
                              borderRadius: '16px',
                              padding: '2px 10px',
                              fontSize: 12,
                              display: 'inline-block'
                            }}
                          >
                            {row.segment_name}
                          </span>
                        </TableCell>
                        <TableCell sx={{ textAlign: 'center' }}>
                          <span
                            style={{
                              color: '#fff',
                              fontWeight: 600,
                              borderRadius: '16px',
                              padding: '2px 10px',
                              fontSize: 12,
                              display: 'inline-block'
                            }}
                          >
                            {row.description}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={3} align="center">
                        Không có dữ liệu
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Box>

            {/* Lịch sử chăm sóc */}
            <Box
              sx={{
                bgcolor: '#fff',
                borderRadius: 2,
                p: 3,
                border: '1px solid #e8e8e8'
              }}
            >
              <Typography variant="h6" fontWeight={600} mb={2}>
                Tickets
              </Typography>
              <Stack gap={1}>
                {ticketsLoading ? (
                  <CircularProgress size={20} />
                ) : ticketsData.length > 0 ? (
                  ticketsData.map(ticket => (
                    <Stack
                      key={ticket.id}
                      direction="row"
                      alignItems="center"
                      justifyContent="space-between"
                      onClick={() => handleOpenTicket(ticket)}
                      sx={{
                        border: '1px solid #e0e0e0',
                        borderRadius: 1,
                        px: 2,
                        py: 1,
                        cursor: 'pointer',
                        '&:hover': { bgcolor: '#f5f5f5' }
                      }}
                    >
                      <Typography
                        sx={{
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          mr: 1
                        }}
                      >
                        {ticket.title} - {ticket.created_at || ''}
                      </Typography>
                      <Stack
                        direction="row"
                        gap={1}
                        alignItems="center"
                        flexShrink={0}
                      >
                        <Chip
                          label={statusLabelMap[ticket.status] || ticket.status}
                          color={statusColors[ticket.status] || 'default'}
                          size="small"
                          sx={{
                            borderRadius: '20px',
                            fontWeight: 500,
                            fontSize: 12
                          }}
                        />
                        <DeleteIcon
                          fontSize="small"
                          sx={{ color: '#9e9e9e', cursor: 'pointer' }}
                          onClick={e => {
                            e.stopPropagation();
                            handleDeleteTicket(ticket.id);
                          }}
                        />
                      </Stack>
                    </Stack>
                  ))
                ) : (
                  <Typography color="text.secondary">
                    Không có lịch sử
                  </Typography>
                )}
              </Stack>
            </Box>
          </Stack>

          {/* Tạo ticket */}
          <Box
            sx={{
              flex: { xs: '1 1 100%', md: '0 0 calc(60% - 16px)' },
              width: '100%',
              bgcolor: '#fff',
              borderRadius: 2,
              p: 3,
              border: '1px solid #e8e8e8'
            }}
          >
            <Typography variant="h6" fontWeight={600} mb={2}>
              Tạo ticket
            </Typography>
            <Stack gap={2}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                gap={{ xs: 2, sm: 1 }}
              >
                <FormControl size="small" fullWidth>
                  <InputLabel shrink>Loại ticket</InputLabel>
                  <Select
                    value={form.ticket_type}
                    label="Loại ticket"
                    displayEmpty
                    notched
                    onChange={handleFormChange('ticket_type')}
                    renderValue={v =>
                      ticketTypes.find(x => x.value === v)?.label || ''
                    }
                  >
                    {ticketTypes.map(t => (
                      <MenuItem key={t.value} value={t.value}>
                        {t.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl size="small" fullWidth>
                  <InputLabel shrink>Chọn trạng thái</InputLabel>
                  <Select
                    value={form.status}
                    label="Chọn trạng thái"
                    displayEmpty
                    notched
                    onChange={handleFormChange('status')}
                    renderValue={v =>
                      ticketStatuses.find(x => x.value === v)?.label || ''
                    }
                  >
                    {ticketStatuses.map(s => (
                      <MenuItem key={s.value} value={s.value}>
                        {s.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl size="small" fullWidth>
                  <InputLabel shrink>Kênh chăm sóc</InputLabel>
                  <Select
                    value={form.channel}
                    label="Kênh chăm sóc"
                    displayEmpty
                    notched
                    onChange={handleFormChange('channel')}
                    renderValue={v =>
                      ticketChannels.find(x => x.value === v)?.label || ''
                    }
                  >
                    {ticketChannels.map(c => (
                      <MenuItem key={c.value} value={c.value}>
                        {c.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Stack>

              <TextField
                size="small"
                label="Tiêu đề *"
                value={form.title}
                onChange={handleFormChange('title')}
                fullWidth
              />

              <TextField
                size="small"
                label="Nội dung chăm sóc *"
                value={form.content}
                onChange={handleFormChange('content')}
                multiline
                rows={4}
                fullWidth
              />

              <TextField
                size="small"
                label="Ngày liên hệ tiếp theo"
                value={form.next_contact_at}
                onChange={handleDateChange}
                placeholder="dd/MM/yyyy"
                fullWidth
              />

              <TextField
                size="small"
                label="Email"
                value={form.email}
                onChange={handleFormChange('email')}
                fullWidth
              />

              {/* <Divider /> */}

              {/* <Stack
                direction="row"
                gap={1}
                justifyContent="flex-start"
                flexWrap="wrap"
              >
                {actionButtons.map(({ id, key, name }) => (
                  <Button
                    key={key}
                    variant={
                      createAction.includes(key) ? 'contained' : 'outlined'
                    }
                    size="small"
                    onClick={() =>
                      setCreateAction(prev =>
                        prev.includes(key)
                          ? prev.filter(k => k !== key)
                          : [...prev, key]
                      )
                    }
                    sx={{
                      px: 1.5,
                      color: createAction.includes(key) ? '#fff' : '#9e9e9e',
                      borderColor: createAction.includes(key)
                        ? undefined
                        : '#bdbdbd',
                      textTransform: 'none',
                      '&:hover': {
                        borderColor: createAction.includes(key)
                          ? undefined
                          : '#9e9e9e'
                      }
                    }}
                  >
                    {name}
                  </Button>
                ))}
              </Stack> */}

              <Button
                variant="contained"
                color="primary"
                onClick={handleSubmitTicket}
                disabled={createTicket.loading}
                sx={{ alignSelf: 'flex-end', px: 4 }}
              >
                {createTicket.loading ? <CircularProgress size={20} /> : 'Lưu'}
              </Button>
            </Stack>
          </Box>

          {/* Chi tiết ticket */}
          <Dialog
            open={dialogOpen}
            onClose={handleCloseDialog}
            maxWidth="sm"
            fullWidth
          >
            <DialogTitle
              sx={{
                textAlign: 'center',
                fontWeight: 700,
                borderBottom: 'none',
                pb: 1
              }}
            >
              Mô tả ticket
              <IconButton
                onClick={handleCloseDialog}
                size="small"
                sx={{ position: 'absolute', right: 12, top: 12 }}
              >
                <CloseIcon
                  sx={{ fontWeight: 900, strokeWidth: 2, color: '#000' }}
                />
              </IconButton>
            </DialogTitle>
            <DialogContent sx={{ borderTop: 'none' }}>
              {selectedTicket && (
                <>
                  {/* Header: ticket title + status chip */}
                  <Stack direction="row" alignItems="center" gap={1} mb={2}>
                    <Typography fontWeight={600}>
                      {selectedTicket.title}
                    </Typography>
                    <Chip
                      label={
                        statusLabelMap[selectedTicket.status] ||
                        selectedTicket.status
                      }
                      color={statusColors[selectedTicket.status] || 'default'}
                      size="small"
                    />
                  </Stack>

                  {/* Ticket info */}
                  <Stack gap={0.75}>
                    <Typography variant="body2">
                      Loại ticket: {selectedTicket.ticket_type || '—'}
                    </Typography>
                    <Typography variant="body2">
                      Kênh chăm sóc: {selectedTicket.channel || '—'}
                    </Typography>
                    <Typography variant="body2">
                      Email: {selectedTicket.email || '—'}
                    </Typography>
                    <Typography variant="body2">
                      Nội dung chăm sóc: {selectedTicket.content || '—'}
                    </Typography>
                  </Stack>

                  {/* Non-close: action buttons + status select + Lưu */}
                  {!['close', 'closed', 'resolved'].includes(
                    selectedTicket?.status
                  ) && (
                    <>
                      {/* <Divider sx={{ my: 2 }} />
                      <Stack direction="row" gap={1} flexWrap="wrap">
                        {actionButtons.map(({ key, name }) => (
                          <Button
                            key={key}
                            variant={
                              dialogAction.includes(key)
                                ? 'contained'
                                : 'outlined'
                            }
                            size="small"
                            onClick={() =>
                              setDialogAction(prev =>
                                prev.includes(key)
                                  ? prev.filter(k => k !== key)
                                  : [...prev, key]
                              )
                            }
                            sx={{
                              textTransform: 'none',
                              color: dialogAction.includes(key)
                                ? '#fff'
                                : '#9e9e9e',
                              borderColor: dialogAction.includes(key)
                                ? undefined
                                : '#bdbdbd',
                              '&:hover': {
                                borderColor: dialogAction.includes(key)
                                  ? undefined
                                  : '#9e9e9e'
                              }
                            }}
                          >
                            {name}
                          </Button>
                        ))}
                      </Stack> */}
                      <Stack
                        direction="row"
                        gap={1}
                        justifyContent="flex-end"
                        alignItems="center"
                        mt={2}
                      >
                        <FormControl size="small" sx={{ minWidth: 130 }}>
                          <Select
                            value={
                              dialogStatus || ticketStatuses[0]?.value || ''
                            }
                            displayEmpty
                            onChange={e => setDialogStatus(e.target.value)}
                            renderValue={v =>
                              ticketStatuses.find(x => x.value === v)?.label ||
                              ticketStatuses[0]?.label ||
                              ''
                            }
                          >
                            {ticketStatuses.map(s => (
                              <MenuItem key={s.value} value={s.value}>
                                {s.label}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                        <Button
                          variant="contained"
                          color="primary"
                          onClick={handleUpdateTicket}
                          disabled={updateTicket.loading}
                          sx={{ px: 3 }}
                        >
                          {updateTicket.loading ? (
                            <CircularProgress size={20} color="inherit" />
                          ) : (
                            'Lưu'
                          )}
                        </Button>
                      </Stack>
                    </>
                  )}
                </>
              )}
            </DialogContent>
          </Dialog>

          {/* Xoá ticket */}
          <Dialog
            open={deleteConfirmOpen}
            onClose={handleCancelDelete}
            maxWidth="xs"
            fullWidth
          >
            <DialogTitle
              sx={{
                textAlign: 'center',
                fontWeight: 700,
                borderBottom: 'none',
                pb: 1
              }}
            >
              Xoá ticket
              <IconButton
                onClick={handleCancelDelete}
                size="small"
                sx={{ position: 'absolute', right: 12, top: 12 }}
              >
                <CloseIcon
                  sx={{ fontWeight: 900, strokeWidth: 2, color: '#000' }}
                />
              </IconButton>
            </DialogTitle>
            <DialogContent sx={{ borderTop: 'none' }}>
              <Typography align="center" sx={{ py: 1 }}>
                Bạn muốn xoá ticket?
              </Typography>
            </DialogContent>
            <Stack
              direction="row"
              gap={2}
              justifyContent="center"
              sx={{ px: 3, pb: 3 }}
            >
              <Button
                variant="outlined"
                onClick={handleCancelDelete}
                sx={{ minWidth: 100, textTransform: 'none' }}
              >
                Huỷ
              </Button>
              <Button
                variant="contained"
                onClick={handleConfirmDelete}
                disabled={deleteTicket.loading}
                sx={{
                  minWidth: 100,
                  textTransform: 'none',
                  bgcolor: '#5c6bc0',
                  '&:hover': { bgcolor: '#3f51b5' }
                }}
              >
                {deleteTicket.loading ? (
                  <CircularProgress size={20} color="inherit" />
                ) : (
                  'Xoá'
                )}
              </Button>
            </Stack>
          </Dialog>
        </Stack>

        {/*Tabs: Tổng hợp, Lịch sử tin đăng, Lịch sử hóa đơn, Lịch sử giao dịch*/}
        <Box
          sx={{
            bgcolor: '#fff',
            borderRadius: 2,
            overflow: 'hidden',
            border: '1px solid #e0e0e0',
            mt: 3,
            mb: 5
          }}
        >
          <Tabs
            value={activeTab}
            onChange={(_, v) => setActiveTab(v)}
            sx={{
              px: 2,
              pt: 1,
              borderBottom: 1,
              borderColor: 'divider',
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 'bold',
                minWidth: 100
              }
            }}
          >
            {/* <Tab label="Tổng quan" /> */}
            <Tab label="Tin đăng" />
            <Tab label="Hóa đơn" />
            <Tab label="Giao dịch" />
          </Tabs>

          <Box sx={{ p: 3, minHeight: '300px' }}>
            {/* {activeTab === 0 && (
              <Box sx={{ p: 3, textAlign: 'center' }}>Đang tổng hợp</Box>
            )} */}
            {activeTab === 0 && (
              <ClassifiedHistoryTab
                data={getClassifieds.items}
                loading={!tabInitiatedRef.current[0] || classifiedLoading}
                hideExpandBody
              />
            )}
            {activeTab === 1 && (
              <InvoiceHistoryTab
                items={invoices}
                loading={!tabInitiatedRef.current[1] || invoicesLoading}
              />
            )}
            {activeTab === 2 && (
              <TransactionHistoryTab
                items={trans?.items}
                loading={!tabInitiatedRef.current[2] || transLoading}
              />
            )}
          </Box>
        </Box>
      </Stack>

      {/* Popup: dữ liệu không tồn tại */}
      <Dialog
        open={notFoundOpen}
        maxWidth="xs"
        fullWidth
        disableEscapeKeyDown
        PaperProps={{
          sx: {
            borderRadius: 3,
            p: 3,
            textAlign: 'center'
          }
        }}
      >
        <Stack spacing={2.5} alignItems="center">
          <WarningAmberRoundedIcon
            sx={{
              fontSize: 50,
              color: 'warning.main'
            }}
          />

          <Box>
            <Typography variant="h6" fontWeight={600}>
              Không có quyền truy cập
            </Typography>

            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Sẽ quay lại sau{' '}
              <Box component="span" sx={{ fontWeight: 600 }}>
                {countdown}s
              </Box>
            </Typography>
          </Box>

          <Button
            variant="contained"
            fullWidth
            onClick={() => router.push('/user-segments')}
            sx={{
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 600
            }}
          >
            Quay lại
          </Button>
        </Stack>
      </Dialog>
    </Page>
  );
}
