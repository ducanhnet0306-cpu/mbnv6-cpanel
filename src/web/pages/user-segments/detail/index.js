import {
    Box,
    Button,
    Chip,
    CircularProgress,
    Divider,
    FormControl,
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
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import DeleteIcon from '@mui/icons-material/Delete';
import { BackdropLoading } from 'components/common/backdrop-loading';
import { BreadCrumb, Page } from 'components/layout/common';
import { parse } from 'query-string';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { userSegmentsAction } from 'redux/actions';
import { defaultDateFormat, formatCurrency, formatDateTime } from 'utils';

const BC_data = [
    { uri: '/user-segments', label: 'Danh sách khách hàng' },
    { label: 'Thông tin khách hàng' }
];

const TICKET_TYPES = [
    { label: 'Chăm sóc', value: 'cham_soc' },
    { label: 'Tư vấn', value: 'tu_van' },
    { label: 'Khiếu nại', value: 'khieu_nai' }
];

const TICKET_STATUSES = [
    { label: 'Mở', value: 'open' },
    { label: 'Đang xử lý', value: 'in_progress' },
    { label: 'Đóng', value: 'close' },
    { label: 'Chờ xử lý', value: 'pending' }
];

const TICKET_CHANNELS = [
    { label: 'Zalo', value: 'zalo' },
    { label: 'Email VIP', value: 'email_vip' },
    { label: 'Email', value: 'email' },
    { label: 'Điện thoại', value: 'phone' }
];

const statusColors = {
    open: 'warning',
    in_progress: 'info',
    close: 'success',
    pending: 'error'
};

const statusLabels = {
    open: 'Open',
    in_progress: 'In Progress',
    close: 'Close',
    pending: 'Pending'
};

const segmentColors = {
    Champion: '#1976d2',
    Loyal: '#388e3c',
    Potential: '#f57c00',
    'New/recent': '#7b1fa2',
    'At risk': '#d32f2f'
};

const defaultForm = {
    type: 'cham_soc',
    status: 'open',
    channel: 'zalo',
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
        createTicket,
        deleteTicket = { loading: false, message: { type: null, content: '' } }
    } = useSelector(state => state.userSegments);

    const [segmentId, setSegmentId] = useState(null);
    const [activeTab, setActiveTab] = useState(0);
    const [form, setForm] = useState({ ...defaultForm });

    useEffect(() => {
        const { id } = parse(location.hash, { parseNumbers: true });
        if (id) {
            setSegmentId(id);
            dispatch(userSegmentsAction.getDetail.request({ id }));
            dispatch(userSegmentsAction.getSegmentHistory.request({ id }));
            dispatch(userSegmentsAction.getTickets.request({ id }));
        }
    }, []);

    useEffect(() => {
        if (createTicket.message?.content?.length > 0) {
            const { type, content } = createTicket.message;
            toast(content, { type });
            dispatch(userSegmentsAction.cleanCreateTicket());
            if (type === 'success' && segmentId) {
                dispatch(userSegmentsAction.getTickets.request({ id: segmentId }));
                setForm({ ...defaultForm });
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

    const handleFormChange = field => e => {
        setForm(prev => ({ ...prev, [field]: e.target.value }));
    };

    const handleDeleteTicket = ticketId => {
        if (!window.confirm('Xác nhận xóa ticket này?')) return;
        dispatch(userSegmentsAction.deleteTicket.request({ ticketId }));
    };

    const handleSubmitTicket = () => {
        if (!form.title?.trim()) {
            toast('Tiêu đề không được để trống', { type: 'error' });
            return;
        }
        if (!form.content?.trim()) {
            toast('Nội dung chăm sóc không được để trống', { type: 'error' });
            return;
        }
        dispatch(userSegmentsAction.createTicket.request({ id: segmentId, ...form }));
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
        const [m, year] = month.split('/');
        return `T${parseInt(m, 10)}/${year}`;
    };

    return (
        <Page title="Thông tin khách hàng" BreadcrumbRender={<BreadCrumb options={BC_data} />}>
            <BackdropLoading loading={loading} />
            <Stack direction="row" gap={2} alignItems="flex-start" sx={{ p: 2, bgcolor: '#f0f2f5', minHeight: '100%' }}>
                {/* Left column – 40% */}
                <Stack gap={2} sx={{ flex: '0 0 40%', minWidth: 0 }}>
                    {/* RFM Info */}
                    <Box sx={{ bgcolor: '#fff', borderRadius: 2, p: 3, border: '1px solid #e8e8e8' }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                            <Typography variant="h6" fontWeight={600}>
                                Thông tin RFM
                            </Typography>
                            {detail?.segment?.name && (
                                <Chip
                                    icon={<ArrowForwardIcon sx={{ fontSize: '16px !important' }} />}
                                    label={detail.segment.name}
                                    sx={{
                                        background: segmentColors[detail.segment.name] || '#1976d2',
                                        color: '#fff',
                                        fontWeight: 600,
                                        '& .MuiChip-icon': { color: '#fff' }
                                    }}
                                />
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
                                    { label: 'Nhóm dự kiến', value: detail.segment?.next_segment_name },
                                    { label: 'Điểm ưu tiên (P)', value: detail.scores?.p },
                                    { label: 'Điểm tương tác (E)', value: detail.scores?.e },
                                    { label: 'Điểm mua gần đây (R)', value: detail.scores?.r },
                                    { label: 'Số lần mua (F)', value: detail.scores?.f },
                                    { label: 'Số tiền', value: formatCurrency(detail.scores?.m || 0) },
                                    {
                                        label: 'Thanh toán',
                                        // API trả new_paid_at dạng "dd/MM/yyyy" → hiển thị trực tiếp
                                        value: `Lần cuối: ${detail.payment?.new_paid_at || '-'}; Số lần: ${detail.payment?.count}; Số tiền: ${formatCurrency(detail.payment?.amount || 0)}`
                                    }
                                ].map(({ label, value }, i) => (
                                    <Box component="li" key={i} sx={{ mb: 0.25 }}>
                                        <Typography variant="body2">
                                            <b>{label}:</b> {value}
                                        </Typography>
                                    </Box>
                                ))}
                            </Box>
                        ) : null}
                    </Box>

                    {/* Suggestions */}
                    <Box sx={{ bgcolor: '#fff', borderRadius: 2, p: 3, border: '1px solid #e8e8e8' }}>
                        <Typography variant="h6" fontWeight={600} mb={2}>
                            Gợi ý chăm sóc
                        </Typography>
                        {detail?.suggestions?.length > 0 ? (
                            <Stack gap={1.5}>
                                {detail.suggestions.map((s, i) => (
                                    <Box key={i} sx={{ border: '1px solid #e0e0e0', borderRadius: 1, p: 1.5 }}>
                                        <Box component="ul" sx={{ m: 0, pl: 2.5, listStyle: 'disc' }}>
                                            {[
                                                { label: 'Bộ phận đảm nhận', value: s.owner },
                                                { label: 'Kênh chăm sóc', value: `${s.channel}${s.action ? ` - ${s.action}` : ''}` },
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

                    {/* Segment history */}
                    <Box sx={{ bgcolor: '#fff', borderRadius: 2, p: 3, border: '1px solid #e8e8e8' }}>
                        <Typography variant="h6" fontWeight={600} mb={2}>
                            Lịch sử thay đổi nhóm
                        </Typography>
                        <Table size="small">
                            <TableHead>
                                <TableRow sx={{ background: '#1565c0' }}>
                                    <TableCell sx={{ color: '#fff', fontWeight: 600 }}>Tháng</TableCell>
                                    <TableCell sx={{ color: '#fff', fontWeight: 600 }}>Nhóm</TableCell>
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
                                            <TableCell>{row.segment_name}</TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={2} align="center">
                                            Không có dữ liệu
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </Box>

                    {/* Ticket history */}
                    <Box sx={{ bgcolor: '#fff', borderRadius: 2, p: 3, border: '1px solid #e8e8e8' }}>
                        <Typography variant="h6" fontWeight={600} mb={2}>
                            Lịch sử chăm sóc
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
                                        sx={{
                                            border: '1px solid #e0e0e0',
                                            borderRadius: 1,
                                            px: 2,
                                            py: 1
                                        }}
                                    >
                                        <Typography>
                                            {ticket.title} -{' '}
                                            {/* API trả created_at dạng "dd/MM/yyyy" → hiển thị trực tiếp */}
                                            {ticket.created_at || ''}
                                        </Typography>
                                        <Stack direction="row" gap={1} alignItems="center">
                                            <Chip
                                                label={statusLabels[ticket.status] || ticket.status}
                                                color={statusColors[ticket.status] || 'default'}
                                                size="small"
                                                sx={{ borderRadius: '20px', fontWeight: 500, fontSize: 12 }}
                                            />
                                            <DeleteIcon fontSize="small" sx={{ color: '#ef9a9a', cursor: 'pointer' }} onClick={() => handleDeleteTicket(ticket.id)} />
                                        </Stack>
                                    </Stack>
                                ))
                            ) : (
                                <Typography color="text.secondary">Không có lịch sử</Typography>
                            )}
                        </Stack>
                    </Box>

                    {/* Tabs bottom */}
                    <Box sx={{ bgcolor: '#fff', borderRadius: 2, border: '1px solid #e8e8e8' }}>
                        <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} sx={{ borderBottom: 1, borderColor: 'divider' }}>
                            <Tab label="Tổng quan" sx={{ textTransform: 'none', fontSize: 14, fontWeight: 500 }} />
                            <Tab label="Lịch sử dịch vụ" sx={{ textTransform: 'none', fontSize: 14, fontWeight: 500 }} />
                            <Tab label="Lịch sử thanh toán" sx={{ textTransform: 'none', fontSize: 14, fontWeight: 500 }} />
                        </Tabs>
                        <Box sx={{ p: 3 }}>
                            {activeTab === 0 && (
                                <>
                                    <Typography variant="body2" color="text.secondary" mb={1}>
                                        Thống kê những dịch vụ đã mua tháng trước
                                    </Typography>
                                    {detail?.services_summary ? (
                                        <Table size="small">
                                            <TableHead>
                                                <TableRow sx={{ background: '#1565c0' }}>
                                                    <TableCell sx={{ color: '#fff' }}>Số tin đăng</TableCell>
                                                    <TableCell sx={{ color: '#fff' }}>Dịch vụ đã mua</TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                <TableRow>
                                                    <TableCell>{detail.services_summary.total}</TableCell>
                                                    <TableCell>
                                                        {detail.services_summary.items?.map((item, i) => (
                                                            <div key={i}>{item}</div>
                                                        ))}
                                                    </TableCell>
                                                </TableRow>
                                            </TableBody>
                                        </Table>
                                    ) : (
                                        <Typography color="text.secondary">Không có dữ liệu</Typography>
                                    )}
                                </>
                            )}
                            {activeTab === 1 && (
                                <Typography color="text.secondary">Không có dữ liệu</Typography>
                            )}
                            {activeTab === 2 && (
                                <Typography color="text.secondary">Không có dữ liệu</Typography>
                            )}
                        </Box>
                    </Box>
                </Stack>

                {/* Right column – Create ticket – 60% */}
                <Box sx={{ flex: '0 0 calc(60% - 16px)', bgcolor: '#fff', borderRadius: 2, p: 3, border: '1px solid #e8e8e8' }}>
                    <Typography variant="h6" fontWeight={600} mb={2}>
                        Tạo ticket
                    </Typography>
                    <Stack gap={2}>
                        <Stack direction="row" gap={1}>
                            <FormControl size="small" fullWidth>
                                <InputLabel>Loại ticket</InputLabel>
                                <Select
                                    value={form.type}
                                    label="Loại ticket"
                                    onChange={handleFormChange('type')}
                                >
                                    {TICKET_TYPES.map(t => (
                                        <MenuItem key={t.value} value={t.value}>
                                            {t.label}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            <FormControl size="small" fullWidth>
                                <InputLabel>Chọn trạng thái</InputLabel>
                                <Select
                                    value={form.status}
                                    label="Chọn trạng thái"
                                    onChange={handleFormChange('status')}
                                >
                                    {TICKET_STATUSES.map(s => (
                                        <MenuItem key={s.value} value={s.value}>
                                            {s.label}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            <FormControl size="small" fullWidth>
                                <InputLabel>Kênh chăm sóc</InputLabel>
                                <Select
                                    value={form.channel}
                                    label="Kênh chăm sóc"
                                    onChange={handleFormChange('channel')}
                                >
                                    {TICKET_CHANNELS.map(c => (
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
                            label="Email"
                            value={form.email}
                            onChange={handleFormChange('email')}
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
                            onChange={handleFormChange('next_contact_at')}
                            placeholder="dd/MM/yyyy"
                            fullWidth
                        />

                        <Divider />

                        <Stack direction="row" gap={1} justifyContent="space-between" flexWrap="wrap">
                            <Button variant="outlined" size="small">
                                Đã liên hệ - cập nhật kết quả
                            </Button>
                            <Button variant="outlined" size="small">
                                Chuyển cho head of sale
                            </Button>
                            <Button variant="outlined" size="small">
                                Đánh dấu khó
                            </Button>
                        </Stack>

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
            </Stack>
        </Page>
    );
}


