import { useEffect, useMemo, useState } from 'react';
import {
  Stack,
  Typography,
  TextField,
  CardContent,
  CardHeader,
  Button
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';
import IconButton from '@mui/material/IconButton';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import {
  CustomButton,
  BackdropLoading,
  SimpleTable,
  Confirmation,
  ComboBox,
  Textarea
} from 'components/common';
import { parse } from 'query-string';
import { toast } from 'react-toastify';
import { Controller, useForm } from 'react-hook-form';
import { V2Page } from 'components/v2/layout';
import { processStatusesUpdate } from '..';
import { invoiceDataObject } from '../data';
import { taxInvoicesServices } from 'services';
import { MSG_TYPES } from 'utils';

const BC = [
  { label: 'Yêu cầu xuất VAT', uri: '/vat-invoice-request' },
  { label: 'Chi tiết thông tin xuất hoá đơn' }
];

const defaultLimit = 20;
const defaultSx = { background: 'white' };
const defaultSize = 'small';
const defaultMaxSx = { width: '100%', background: 'white' };

const defaultValues = {
  status: 0,
  city_id: 0,
  district_id: 0,
  keyword: '',
  offset: 0,
  limit: defaultLimit
};

const InfoAccount = [
  {
    label: 'Mã tài khoản',
    field: 'user_id',
    is_disable: true
  },
  {
    label: 'Số điện thoại',
    field: 'phone',
    is_disable: true
  }
];

const InfoTaxInvoice = [
  {
    label: 'Mã số thuế',
    field: 'tax_code',
    is_disable: false,
    required: true
  },
  {
    label: 'Tên công ty',
    field: 'company_name',
    is_disable: false,
    required: false
  },
  {
    label: 'Địa chỉ công ty',
    field: 'company_address',
    is_disable: false,
    required: false
  },
  {
    label: 'Tên người mua hàng',
    field: 'buyer_name',
    is_disable: false,
    required: false,
    width: '50%'
  },
  {
    label: 'CCCD',
    field: 'cccd',
    is_disable: false,
    required: false,
    width: '50%'
  },
  {
    label: 'Email nhận hóa đơn',
    field: 'email',
    is_disable: false,
    required: false,
    width: '50%'
  },
  {
    label: 'Mã số ĐVQHNS',
    field: 'business_registration',
    is_disable: false,
    required: false,
    width: '50%'
  },

  {
    label: 'Nội dung xuất hóa đơn',
    field: 'invoice_purpose',
    is_disable: false,
    required: false,
    type: 'textarea'
  },
  {
    label: 'Thuế xuất',
    field: 'tax_rate_display',
    is_disable: true,
    required: true,
    width: '50%'
  },
  {
    label: 'Số tiền thuế',
    field: 'tax_amount_display',
    is_disable: false,
    required: true,
    width: '50%'
  }
];

const InfoInvoice = [
  {
    label: 'Mã hóa đơn',
    field: 'issued_no',
    is_disable: true
  },
  {
    label: 'Mã tra cứu phát hành hóa đơn',
    field: 'issued_code',
    is_disable: true
  },
  {
    label: 'Thời gian phát hành',
    field: 'issue_at_display',
    is_disable: true
  },
  {
    label: 'Hình thức thanh toán',
    field: 'payment_method',
    is_disable: true
  }
];

const MigrateWardMapping = () => {
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState(invoiceDataObject);

  const [processStatusUpdate, setProcessStatusUpdate] = useState();
  const [confirmDeleTransaction, setConfirmDeleTransaction] = useState(false);
  const [transactionDelete, setTransactionDelete] = useState(null);
  const [idInvoice, setIdInvoice] = useState(0);

  const {
    setValue,
    getValues,
    watch,
    reset,
    control,
    handleSubmit,
    trigger,
    formState: { errors }
  } = useForm({
    defaultValues
  });

  const { id } = parse(location.hash);

  useEffect(() => {
    if (id) {
      setIdInvoice(id);
      getDetailInvoice(id);
    }
  }, [id]);

  useEffect(() => {
    if (Object.keys(detail).length > 0) {
      reset({ ...detail });
    }
  }, [detail]);

  const getDetailInvoice = async id => {
    const resp = await taxInvoicesServices.getDetailInvoice({
      id
    });
    if (resp.success) {
      toast(resp.response?.message, { type: MSG_TYPES.SUCCESS });
    } else {
      toast(resp.response?.message, { type: MSG_TYPES.ERROR });
    }
  };

  const onSubmit = async values => {
    console.log('values >>', values);
  };

  const sendEmail = async () => {};

  // delete Transaction
  const onDeleteTransaction = item => {
    setTransactionDelete(item);
    setConfirmDeleTransaction(true);
  };

  const onConfirmDeleteTransaction = async () => {
    setLoading(true);
    const resp = await taxInvoicesServices.deleteTransaction({
      id: transactionDelete.id
    });
    if (resp.success) {
      toast(resp.response?.message, { type: MSG_TYPES.SUCCESS });
    } else {
      toast(resp.response?.message, { type: MSG_TYPES.ERROR });
    }
    setConfirmDeleTransaction(false);
    setTransactionDelete(null);
    setLoading(false);
  };

  const onCancelDeleteTransaction = () => {
    setTransactionDelete(null);
    setConfirmDeleTransaction(false);
  };

  const RenderInfo = ({ title, inputs, isExport = false }) => {
    return (
      <Box fullWidth align="left" cssBox="padding: 24px;">
        <Stack gap={2}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Stack direction="row" gap={1}>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                {title}
              </Typography>

              {isExport && (
                <Typography
                  sx={{
                    backgroundColor: '#ECF6FE',
                    color: '#0B74E5',
                    padding: '4px 8px',
                    borderRadius: '16px'
                  }}
                  align="center"
                >
                  Chờ xuất
                </Typography>
              )}
            </Stack>
            {isExport && (
              <CustomButton
                content="Gửi email"
                size="small"
                onClick={sendEmail}
                disabled={true}
                sx={{
                  backgroundColor: 'rgba(0, 0, 0, 0.05)',
                  color: '#212325',
                  fontWeight: '700',
                  fontSize: '15px',
                  '&:hover': {
                    backgroundColor: 'rgba(0, 0, 0, 0.05)',
                    boxShadow: 'none'
                  },
                  '&.Mui-disabled': {
                    opacity: 0.9,
                    backgroundColor: 'rgba(0, 0, 0, 0.05)',
                    cursor: 'not-allowed'
                  }
                }}
              />
            )}
          </Stack>

          <Stack gap={2} direction="row" flexWrap="wrap" width="100%">
            {inputs.map(item => (
              <Stack
                direction="column"
                gap="4px"
                width={item?.width ? `calc(${item?.width} - 8px)` : `100%`}
              >
                <Typography
                  variant="subtitle1"
                  gutterBottom
                  sx={{ fontWeight: 'bold' }}
                >
                  {item.label}{' '}
                  {item?.required && (
                    <span style={{ color: 'red' }} variant="body1">
                      *
                    </span>
                  )}
                </Typography>
                {item?.type === 'textarea' ? (
                  <Controller
                    name={item.field}
                    control={control}
                    render={({ field }) => (
                      <Textarea
                        {...field}
                        label=""
                        variant="outlined"
                        width={'100%'}
                        sx={{ background: 'white' }}
                      />
                    )}
                  />
                ) : (
                  <Controller
                    name={item.field}
                    rules={{
                      required: item?.required
                        ? `${item.label} là bắt buộc`
                        : false
                    }}
                    control={control}
                    render={({ field, fieldState: { error } }) => (
                      <TextField
                        disabled={item?.is_disable || false}
                        InputProps={{
                          readOnly: item?.is_disable || false
                        }}
                        error={!!error}
                        helperText={error?.message}
                        label=""
                        size="small"
                        {...field}
                        sx={{
                          '& .MuiInputBase-root': {
                            backgroundColor: item?.is_disable
                              ? '#F4F3F6'
                              : 'transparent',

                            '&.Mui-error': {
                              '& .MuiOutlinedInput-notchedOutline': {
                                borderColor: '#d32f2f',
                                borderWidth: '2px'
                              }
                            }
                          },
                          '& .MuiInputBase-input': {
                            backgroundColor: item?.is_disable
                              ? '#F4F3F6'
                              : 'transparent'
                          },
                          // Additional error styling for focused state
                          '& .MuiInputBase-root.Mui-error.Mui-focused': {
                            '& .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#d32f2f'
                            }
                          }
                        }}
                      />
                    )}
                  />
                )}
              </Stack>
            ))}
          </Stack>
        </Stack>
      </Box>
    );
  };

  const renderTransactionInfo = () => {
    const columns = useMemo(() => [
      { label: 'Mã giao dịch', id: 'code', minWidth: 50 },
      {
        label: 'Ngày phát sinh',
        id: 'create_date',
        align: 'left',
        minWidth: 80
      },
      { label: 'Số tiền', id: 'amount', align: 'left', minWidth: 80 },
      {
        label: 'Hình thức thanh toán',
        id: 'payment_type',
        align: 'left',
        minWidth: 80
      },
      {
        id: 'commands',
        label: 'Thao tác',
        align: 'right',
        render: item => {
          return (
            <IconButton
              aria-label="delete"
              onClick={() => onDeleteTransaction(item)}
            >
              <DeleteIcon />
            </IconButton>
          );
        }
      }
    ]);

    return (
      <Box fullWidth align="left">
        <Stack
          direction="row"
          spacing={2}
          sx={{
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            mb: 2
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
            Thông tin giao dịch
          </Typography>
          <Button variant="text" startIcon={<AddIcon />}>
            Thêm giao dịch
          </Button>
        </Stack>

        {detail?.transaction_invoices?.length > 0 && (
          <SimpleTable
            columns={columns}
            rows={detail?.transaction_invoices}
            // page={curPage}
            // count={pageCount}
            // total={total}
            page={0}
            count={3}
            total={30}
            // onPageChange={pageChangeHandler}
          />
        )}
      </Box>
    );
  };

  const renderInvoiceInfor = () => {
    return (
      <Box fullWidth>
        <CardHeader
          title={
            <Stack direction="row" gap={1}>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                Thông tin hóa đơn
              </Typography>
              <Typography
                sx={{
                  backgroundColor: '#ECF6FE',
                  color: '#0B74E5',
                  padding: '4px 8px',
                  borderRadius: '16px'
                }}
                align="center"
              >
                Chờ xuất
              </Typography>
            </Stack>
          }
        />
        <CardContent>
          <Stack direction="column" spacing={2} sx={{ padding: '0px 16px' }}>
            <Typography
              variant="subtitle1"
              gutterBottom
              sx={{ fontWeight: 'bold' }}
            >
              Mã hóa đơn
            </Typography>
            <TextField
              label=""
              value={''}
              size="small"
              fullWidth
              InputProps={{
                readOnly: true,
                sx: { backgroundColor: '#f5f5f5', color: '#666' }
              }}
              sx={{
                ...(!isMobile ? defaultSx : defaultMaxSx),
                ...{
                  '& .MuiInputBase-root': {
                    backgroundColor: '#f5f5f5'
                  },
                  '& .MuiInputBase-input': {
                    color: '#666'
                  }
                }
              }}
            />
            <Typography
              variant="subtitle1"
              gutterBottom
              sx={{ fontWeight: 'bold' }}
            >
              Mã tra cứu phát hành hóa đơn
            </Typography>
            <TextField
              label=""
              value={''}
              size="small"
              fullWidth
              InputProps={{
                readOnly: true,
                sx: { backgroundColor: '#f5f5f5', color: '#666' }
              }}
              sx={{
                ...(!isMobile ? defaultSx : defaultMaxSx),
                ...{
                  '& .MuiInputBase-root': {
                    backgroundColor: '#f5f5f5'
                  },
                  '& .MuiInputBase-input': {
                    color: '#666'
                  }
                }
              }}
            />
            <Typography
              variant="subtitle1"
              gutterBottom
              sx={{ fontWeight: 'bold' }}
            >
              Thời gian phát hành
            </Typography>
            <TextField
              label=""
              value={''}
              size="small"
              fullWidth
              InputProps={{
                readOnly: true,
                sx: { backgroundColor: '#f5f5f5', color: '#666' }
              }}
              sx={{
                ...(!isMobile ? defaultSx : defaultMaxSx),
                ...{
                  '& .MuiInputBase-root': {
                    backgroundColor: '#f5f5f5'
                  },
                  '& .MuiInputBase-input': {
                    color: '#666'
                  }
                }
              }}
            />
            <Typography
              variant="subtitle1"
              gutterBottom
              sx={{ fontWeight: 'bold' }}
            >
              Hình thức thanh toán
            </Typography>
            <TextField
              label=""
              value={''}
              size="small"
              fullWidth
              InputProps={{
                readOnly: true,
                sx: { backgroundColor: '#f5f5f5', color: '#666' }
              }}
              sx={{
                ...(!isMobile ? defaultSx : defaultMaxSx),
                ...{
                  '& .MuiInputBase-root': {
                    backgroundColor: '#f5f5f5'
                  },
                  '& .MuiInputBase-input': {
                    color: '#666'
                  }
                }
              }}
            />
          </Stack>
        </CardContent>
      </Box>
    );
  };

  return (
    <V2Page title={BC[1].label}>
      <Page BreadcrumbRender={<BreadCrumb options={BC} />}>
        <BackdropLoading loading={loading} />
        {/* {migrateWardById && ( */}
        <form onSubmit={handleSubmit(onSubmit)} id="form-update">
          <Stack gap="6px" width={isMobile ? '100%' : '674px'}>
            <RenderInfo title="Thông tin tài khoản" inputs={InfoAccount} />
            <RenderInfo
              title="Thông tin yêu cầu xuất hóa đơn"
              inputs={InfoTaxInvoice}
            />
            {renderTransactionInfo()}
            <RenderInfo
              title="Thông tin hóa đơn"
              inputs={InfoInvoice}
              isExport={true}
            />
          </Stack>
        </form>
        {/* )} */}
      </Page>
      <Stack width="100%" minHeight={isMobile ? '120px' : '90px'} />
      <Stack
        direction={isMobile ? 'column' : 'row'}
        gap={2}
        sx={{
          justifyContent: 'flex-end',
          alignItems: 'center',
          zIndex: 99,
          position: 'fixed',
          bottom: 10,
          left: isMobile ? '0' : '35%',
          backgroundColor: '#F2F2F2',
          border: '1px solid #ddd',
          borderRadius: '12px',
          padding: '8px 16px',
          width: isMobile ? '100%' : 'auto'
        }}
      >
        <ComboBox
          options={processStatusesUpdate}
          label="Trạng thái"
          onChange={v => setProcessStatusUpdate(v)}
          value={processStatusUpdate}
          sx={{ width: 230, background: 'white' }}
          size={defaultSize}
        />
        <Stack
          direction="row"
          spacing={2}
          sx={{
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <Button
            variant="contained"
            type="submit"
            form="form-update"
            sx={{
              width: 170,
              backgroundColor: '#D14200',
              '&:hover': {
                backgroundColor: '#BB3C01FF'
              }
            }}
          >
            Lưu
          </Button>
          <Button
            variant="contained"
            sx={{
              width: 100,
              backgroundColor: '#0000001A',
              color: '#212325',
              '&:hover': {
                backgroundColor: '#0000002D' // Giữ nguyên màu khi hover
              }
            }}
          >
            Kế tiếp
          </Button>
        </Stack>
      </Stack>

      {confirmDeleTransaction && (
        <Confirmation
          content={
            <div>{`Bạn có chắc muốn xóa thông tin giao dịch, Mã giao dịch ${transactionDelete.id} ?`}</div>
          }
          open={confirmDeleTransaction}
          onConfirm={() => onConfirmDeleteTransaction()}
          onCancel={() => onCancelDeleteTransaction()}
        />
      )}
    </V2Page>
  );
};

export default MigrateWardMapping;
