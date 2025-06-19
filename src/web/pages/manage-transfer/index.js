import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
  Box,
  Divider,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Autocomplete
} from '@mui/material';
import {
  BackdropLoading,
  Button,
  ComboBox,
  CustomButton
} from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import { DateTimePicker, LocalizationProvider } from '@mui/lab';
import AdapterDateFns from '@mui/lab/AdapterDateFns';
import { useIsMobile } from 'hooks';
import { useEffect, useState, useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { userServices } from 'services';
import Head from 'next/head';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

const BC_data = [{ label: 'Chuyển Chăm Sóc' }];
const defaultSize = 'small';
const defaultSx = { width: '100%', background: 'white' };
const Key = process.env.KEY_MANAGE_TRANSFER;

const TASK_OPTIONS = [
  { value: 'mbn', label: 'Chuyển chăm sóc MBN' },
  { value: 'mogi', label: 'Chuyển chăm sóc Mogi' },
  { value: 'commission', label: 'Chuyển thụ hưởng' }
];

const ManageTransfer = () => {
  const { compactCpanels } = useSelector(state => state.user);
  const { changeManageMulti } = useSelector(state => state.user);
  const [taskType, setTaskType] = useState('');
  const [maxLimit, setMaxLimit] = useState('');
  const [fromUserId, setFromUserId] = useState(null);
  const [toUserIds, setToUserIds] = useState([]);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [isConfirmPopup, setIsConfirmPopup] = useState(false);
  const [confirmationKey, setConfirmationKey] = useState('');
  const [hasAccess, setHasAccess] = useState(false);

  const isMobile = useIsMobile();

  // Kiểm tra quyền truy cập
  useEffect(() => {
    const validateToken = async () => {
      const resp = await userServices.validToken();
      if (resp && resp.success && !resp.response?.is_operator) {
        toast.error('Bạn không có quyền truy cập');
        setHasAccess(false);
      } else {
        setHasAccess(true);
      }
    };
    validateToken();
  }, []);

  const getUserById = useCallback(
    id => {
      return compactCpanels?.find(user => user.id === id);
    },
    [compactCpanels]
  );

  const getUserNameById = useCallback(
    id => {
      const user = getUserById(id);
      return user?.user_name || '';
    },
    [getUserById]
  );

  const getTaskLabel = useCallback(value => {
    const task = TASK_OPTIONS.find(opt => opt.value === value);
    return task?.label || '';
  }, []);

  // Form validation
  const isFormValid = useMemo(() => {
    const basicValid =
      taskType && fromUserId && toUserIds.length > 0 && maxLimit;

    if (taskType === 'commission') {
      return basicValid && startDate && endDate;
    }

    return basicValid;
  }, [taskType, fromUserId, toUserIds, maxLimit, startDate, endDate]);

  const isConfirmationValid = useMemo(() => {
    return confirmationKey === Key;
  }, [confirmationKey]);

  // Generate description
  const description = useMemo(() => {
    if (!taskType) return '';

    const task = getTaskLabel(taskType);
    const fromUser = getUserNameById(fromUserId);
    const toUsers = toUserIds.map(id => getUserNameById(id)).join(', ');

    let desc = `${task} từ ${fromUser || '[Chưa chọn]'} đến ${
      toUsers || '[Chưa chọn]'
    }`;

    if (taskType === 'commission' && startDate && endDate) {
      const fromDateStr = format(startDate, 'dd/MM/yyyy HH:mm', { locale: vi });
      const toDateStr = format(endDate, 'dd/MM/yyyy HH:mm', { locale: vi });
      desc += ` vào thời gian từ ${fromDateStr} đến ${toDateStr}`;
    }

    return desc;
  }, [
    taskType,
    fromUserId,
    toUserIds,
    startDate,
    endDate,
    getTaskLabel,
    getUserNameById
  ]);

  // Event handlers
  const handleTaskChange = useCallback(event => {
    const value = event.target.value;
    setTaskType(value);

    // Reset date fields if not commission task
    if (value !== 'commission') {
      setStartDate(null);
      setEndDate(null);
    }
  }, []);

  const handleToUsersChange = useCallback((event, newValue) => {
    setToUserIds(newValue.map(user => user.id));
  }, []);

  const handleOpenConfirmDialog = useCallback(() => {
    if (!isFormValid) {
      toast.warning('Vui lòng điền đầy đủ thông tin bắt buộc');
      return;
    }
    setConfirmationKey('');
    setIsConfirmPopup(true);
  }, [isFormValid]);

  const handleCloseConfirmDialog = useCallback(() => {
    setIsConfirmPopup(false);
    setConfirmationKey('');
  }, []);

  const handleConfirmTransfer = async () => {
    if (!isConfirmationValid) {
      toast.error('Key xác nhận không đúng');
      return;
    }

    try {
      const payload = {
        [taskType]: true,
        from_manage_by: getUserNameById(fromUserId),
        to_manage_by: toUserIds.map(id => getUserNameById(id)).join(','),
        limit: parseInt(maxLimit)
      };

      if (taskType === 'commission') {
        payload.start_date = startDate.toISOString();
        payload.end_date = endDate.toISOString();
      }

      const resp = await userServices.changeManageMulti(payload);

      if (resp.success) {
        toast.success('Thực hiện thành công');
        handleResetForm();
        setIsConfirmPopup(false);
      } else {
        toast.error(resp.response?.message || 'Có lỗi xảy ra');
      }
    } catch (error) {
      console.error('Transfer error:', error);
      toast.error('Có lỗi xảy ra khi thực hiện');
    }
  };

  const handleResetForm = useCallback(() => {
    setTaskType('');
    setMaxLimit('');
    setFromUserId(null);
    setToUserIds([]);
    setStartDate(null);
    setEndDate(null);
  }, []);

  const availableToUsers = useMemo(() => {
    return compactCpanels?.filter(user => user.id !== fromUserId) || [];
  }, [compactCpanels, fromUserId]);

  const selectedToUsers = useMemo(() => {
    return toUserIds.map(id => getUserById(id)).filter(Boolean);
  }, [toUserIds, getUserById]);

  const containerStyle = useMemo(
    () => ({
      width: isMobile ? '100%' : 600,
      maxWidth: isMobile ? '100vw' : 600,
      margin: '0 auto',
      padding: isMobile ? '8px' : '16px'
    }),
    [isMobile]
  );

  const fieldSize = useMemo(
    () => (isMobile ? 'medium' : defaultSize),
    [isMobile]
  );

  const fieldSx = useMemo(
    () => ({
      ...defaultSx,
      minHeight: isMobile ? '48px' : '40px',
      '& .MuiInputBase-root': {
        minHeight: isMobile ? '48px' : '40px'
      }
    }),
    [isMobile]
  );

  const buttonSize = useMemo(() => (isMobile ? 'large' : 'medium'), [isMobile]);

  if (!hasAccess) {
    return (
      <Head>
        <title>Chuyển Chăm Sóc</title>
      </Head>
    );
  }

  return (
    <>
      <Head>
        <title>Chuyển Chăm Sóc</title>
      </Head>

      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <BackdropLoading loading={changeManageMulti.loading} />

        <Box sx={containerStyle}>
          <Typography
            variant={isMobile ? 'h6' : 'h5'}
            gutterBottom
            align="center"
            sx={{
              mb: isMobile ? 2 : 4,
              fontWeight: 600,
              px: isMobile ? 1 : 0
            }}
          >
            Chuyển Chăm Sóc
          </Typography>

          <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={vi}>
            <Stack spacing={isMobile ? 2.5 : 3}>
              <FormControl fullWidth size={fieldSize}>
                <InputLabel>
                  Tác vụ <span style={{ color: 'red' }}>*</span>
                </InputLabel>
                <Select
                  value={taskType}
                  label="Tác vụ *"
                  onChange={handleTaskChange}
                  sx={fieldSx}
                  MenuProps={{
                    PaperProps: {
                      style: {
                        minWidth: isMobile ? '100%' : 250
                      }
                    }
                  }}
                >
                  {TASK_OPTIONS.map(option => (
                    <MenuItem
                      key={option.value}
                      value={option.value}
                      sx={{
                        minHeight: isMobile ? '48px' : 'auto',
                        fontSize: isMobile ? '16px' : '14px'
                      }}
                    >
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField
                label={
                  <>
                    Thực hiện tối đa <span style={{ color: 'red' }}>*</span>
                  </>
                }
                type="number"
                value={maxLimit}
                onChange={e => setMaxLimit(e.target.value)}
                size={fieldSize}
                fullWidth
                sx={fieldSx}
                inputProps={{
                  min: 1,
                  style: { fontSize: isMobile ? '16px' : '14px' }
                }}
              />

              <ComboBox
                labelAttribute="user_name"
                valueAttribute="id"
                label={
                  <>
                    Từ nhân viên <span style={{ color: 'red' }}>*</span>
                  </>
                }
                placeholder="Chọn nhân viên"
                options={compactCpanels || []}
                sx={fieldSx}
                size={fieldSize}
                value={fromUserId}
                onChange={setFromUserId}
              />

              <Autocomplete
                multiple
                id="to-users-autocomplete"
                options={availableToUsers}
                getOptionLabel={option => option.user_name || ''}
                value={selectedToUsers}
                onChange={handleToUsersChange}
                filterSelectedOptions
                renderInput={params => (
                  <TextField
                    {...params}
                    label={
                      <>
                        Đến nhân viên <span style={{ color: 'red' }}>*</span>
                      </>
                    }
                    placeholder="Chọn nhân viên"
                    size={fieldSize}
                    sx={fieldSx}
                    inputProps={{
                      ...params.inputProps,
                      style: { fontSize: isMobile ? '16px' : '14px' }
                    }}
                  />
                )}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip
                      variant="outlined"
                      label={option.user_name}
                      size={isMobile ? 'medium' : 'small'}
                      {...getTagProps({ index })}
                      key={option.id}
                      sx={{
                        maxWidth: isMobile ? '140px' : '120px',
                        fontSize: isMobile ? '14px' : '12px',
                        height: isMobile ? '32px' : '24px',
                        '& .MuiChip-label': {
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }
                      }}
                    />
                  ))
                }
                sx={{
                  '& .MuiAutocomplete-inputRoot': {
                    minHeight:
                      selectedToUsers.length > (isMobile ? 2 : 3)
                        ? isMobile
                          ? '96px'
                          : '80px'
                        : isMobile
                        ? '48px'
                        : '40px',
                    background: 'white'
                  }
                }}
                ListboxProps={{
                  style: {
                    fontSize: isMobile ? '16px' : '14px'
                  }
                }}
              />

              {taskType === 'commission' && (
                <>
                  <DateTimePicker
                    label={
                      <>
                        Từ ngày <span style={{ color: 'red' }}>*</span>
                      </>
                    }
                    value={startDate}
                    onChange={setStartDate}
                    inputFormat="dd/MM/yyyy HH:mm"
                    renderInput={params => (
                      <TextField
                        {...params}
                        size={fieldSize}
                        fullWidth
                        sx={fieldSx}
                        inputProps={{
                          ...params.inputProps,
                          style: { fontSize: isMobile ? '16px' : '14px' }
                        }}
                      />
                    )}
                  />

                  <DateTimePicker
                    label={
                      <>
                        Đến ngày <span style={{ color: 'red' }}>*</span>
                      </>
                    }
                    value={endDate}
                    onChange={setEndDate}
                    minDateTime={startDate}
                    inputFormat="dd/MM/yyyy HH:mm"
                    renderInput={params => (
                      <TextField
                        {...params}
                        size={fieldSize}
                        fullWidth
                        sx={fieldSx}
                        inputProps={{
                          ...params.inputProps,
                          style: { fontSize: isMobile ? '16px' : '14px' }
                        }}
                      />
                    )}
                  />
                </>
              )}

              <Box
                sx={{
                  mt: isMobile ? 2 : 3,
                  p: isMobile ? 1.5 : 2,
                  bgcolor: 'grey.50',
                  borderRadius: 1,
                  minHeight: isMobile ? '80px' : '60px',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{
                    fontStyle: description ? 'normal' : 'italic',
                    lineHeight: 1.4,
                    fontSize: isMobile ? '14px' : '13px',
                    display: '-webkit-box',
                    WebkitLineClamp: isMobile ? 3 : 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                >
                  <strong>Mô tả:</strong>{' '}
                  {description ||
                    'Vui lòng chọn các trường thông tin để xem mô tả'}
                </Typography>
              </Box>

              <Stack
                direction={isMobile ? 'column' : 'row'}
                spacing={2}
                justifyContent="center"
                sx={{
                  mt: isMobile ? 3 : 2,
                  px: isMobile ? 1 : 0
                }}
              >
                <CustomButton
                  content="Thực hiện"
                  onClick={handleOpenConfirmDialog}
                  disabled={!isFormValid}
                  variant="contained"
                  size={buttonSize}
                  sx={{
                    minHeight: isMobile ? '48px' : '36px',
                    fontSize: isMobile ? '16px' : '14px',
                    width: isMobile ? '100%' : 'auto'
                  }}
                />

                <Button
                  variant="outlined"
                  onClick={handleResetForm}
                  sx={{
                    textTransform: 'none',
                    minHeight: isMobile ? '48px' : '36px',
                    fontSize: isMobile ? '16px' : '14px',
                    width: isMobile ? '100%' : 'auto'
                  }}
                  size={buttonSize}
                >
                  Đặt lại
                </Button>
              </Stack>
            </Stack>
          </LocalizationProvider>
        </Box>
      </Page>

      <Dialog
        open={isConfirmPopup}
        onClose={handleCloseConfirmDialog}
        fullWidth={true}
        fullScreen={isMobile}
        maxWidth={isMobile ? false : 'sm'}
        PaperProps={{
          sx: {
            borderRadius: isMobile ? 0 : 2,
            margin: isMobile ? 0 : 2,
            maxHeight: isMobile ? '100vh' : '90vh'
          }
        }}
      >
        <DialogTitle
          sx={{
            padding: isMobile ? '20px 16px 12px' : '16px 24px 8px',
            textAlign: 'center',
            fontWeight: 600,
            fontSize: isMobile ? '18px' : '16px'
          }}
        >
          Xác nhận thực hiện
        </DialogTitle>

        <Divider />

        <DialogContent
          sx={{
            padding: isMobile ? '16px' : '20px 24px',
            overflow: 'auto'
          }}
        >
          <Typography
            variant="body1"
            gutterBottom
            sx={{ fontSize: isMobile ? '16px' : '14px' }}
          >
            Thông tin thực hiện:
          </Typography>

          <Box
            sx={{
              mt: 2,
              p: isMobile ? 1.5 : 2,
              bgcolor: 'grey.50',
              borderRadius: 1
            }}
          >
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                lineHeight: 1.5,
                whiteSpace: 'pre-wrap',
                fontSize: isMobile ? '14px' : '13px'
              }}
            >
              {description}
            </Typography>
          </Box>

          <TextField
            label={
              <>
                Nhập key xác nhận <span style={{ color: 'red' }}>*</span>
              </>
            }
            value={confirmationKey}
            onChange={e => setConfirmationKey(e.target.value)}
            fullWidth
            size={isMobile ? 'medium' : 'small'}
            sx={{
              mt: 3,
              '& .MuiInputBase-root': {
                minHeight: isMobile ? '48px' : '40px'
              }
            }}
            placeholder="Vui lòng nhập key để xác nhận"
            error={confirmationKey && !isConfirmationValid}
            helperText={
              confirmationKey && !isConfirmationValid ? 'Key không đúng' : ''
            }
            inputProps={{
              style: { fontSize: isMobile ? '16px' : '14px' }
            }}
          />
        </DialogContent>

        <Divider />

        <DialogActions
          sx={{
            padding: isMobile ? '16px' : '12px 24px 20px',
            justifyContent: 'center',
            flexDirection: isMobile ? 'column' : 'row'
          }}
        >
          <Stack
            direction={isMobile ? 'column' : 'row'}
            spacing={2}
            sx={{ width: isMobile ? '100%' : 'auto' }}
          >
            <CustomButton
              content="Xác nhận"
              onClick={handleConfirmTransfer}
              disabled={!isConfirmationValid}
              variant="contained"
              color="primary"
              sx={{
                minHeight: isMobile ? '48px' : '36px',
                fontSize: isMobile ? '16px' : '14px',
                width: isMobile ? '100%' : 'auto'
              }}
            />
            <Button
              variant="outlined"
              onClick={handleCloseConfirmDialog}
              sx={{
                fontSize: isMobile ? '16px' : '14px',
                textTransform: 'none',
                minHeight: isMobile ? '48px' : '36px',
                minWidth: isMobile ? '100%' : '80px'
              }}
            >
              Hủy bỏ
            </Button>
          </Stack>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default ManageTransfer;
