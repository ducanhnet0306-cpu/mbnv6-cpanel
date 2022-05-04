import {
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  InputLabel,
  List,
  ListItem,
  ListSubheader,
  MenuItem,
  Select,
  Stack,
  TextField
} from '@mui/material';
import { MainContent } from 'components/layout/common';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { rewardRuleAction } from 'redux/actions';
import { resources } from 'resources';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { DatePicker, LoadingButton } from '@mui/lab';
import {
  defaultDateFormat,
  defaultDateMask,
  isDateValid,
  MSG_TYPES,
  websites
} from 'utils';
import { parse } from 'query-string';
import {
  Confirmation,
  MultiInput,
  MultiSelect,
  NumberInput,
  Title
} from 'components/common';
import {
  couponServices,
  invoiceServices,
  walletPaygateServices
} from 'services';
import { compareDesc, endOfDay, startOfDay } from 'date-fns';

const defaultSize = 'small';
const defaultSpacing = 3;
const defaultSx = { width: 300 };

const schema = yup
  .object({
    name: yup.string().required(resources.rewardRule.nameIsRequired),
    reward_type_id: yup
      .number()
      .typeError(resources.rewardRule.rewardTypeIdIsRequired),
    rule_quantity_from: yup
      .number()
      .typeError(resources.rewardRule.ruleQuantityFromIsRequired)
      .max(
        yup.ref('rule_quantity_to'),
        resources.rewardRule.ruleQuantityFromIsMoreThanRuleQuantityTo
      ),
    rule_quantity_to: yup
      .number()
      .typeError(resources.rewardRule.ruleQuantityToIsRequired),
    rule_created_from: yup
      .date()
      .nullable()
      .typeError(resources.rewardRule.ruleCreatedFromIsInvalid),
    rule_created_to: yup
      .date()
      .nullable()
      .typeError(resources.rewardRule.ruleCreatedToIsInvalid)
  })
  .required();

const formDefaultValues = {
  site_id: websites[0].value,
  name: '',
  rule_amounts: [],
  rule_invoice_types: [],
  rule_paygates: [],
  rule_service_codes: [],
  rule_service_pattern: false,
  rule_quantity_from: 0,
  rule_quantity_to: 0,
  rule_created_from: null,
  rule_created_to: null,
  reward_type_id: '',
  reward_amounts: [],
  reward_percent: false,
  reward_multi_coupon: false,
  reward_multi_amount: '',
  reward_expiration_days: 30,
  invoice_type_id: '',
  limit_per_user: 1,
  limit_max_amount: '',
  publish: false,
  message: '',
  description: '',
  created_by: '',
  updated_by: '',
  created: '',
  updated: ''
};

const RewardRule = ({ isAdd }) => {
  const router = useRouter();
  const dispatch = useDispatch();

  const {
    modifyRewardRule: { loading, message: modifyRewardRuleMessage },
    getRewardRule: { rewardRule, message: getRewardRuleMessage }
  } = useSelector(state => state.rewardRule);

  const [pageTitle] = useState(
    isAdd
      ? resources.rewardRule.addPageTitle
      : resources.rewardRule.updatePageTitle
  );
  const [getRewardRuleError, setGetRewardRuleError] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [invoiceTypes, setInvoiceTypes] = useState([]);
  const [paygates, setPaygates] = useState([]);
  const [rewardTypes, setRewardTypes] = useState([]);
  const [unmounted, setUnmounted] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    watch,
    setError,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues: formDefaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  // Clear all when unmount.
  useEffect(() => {
    return () => {
      setUnmounted(true);
      dispatch(rewardRuleAction.clearAllModifyRewardRule());
    };
  }, []);

  // Gọi api lấy data cho Select.
  useEffect(() => {
    getPaygates();
    getRewardTypes();
    getInvoiceTypes();
  }, []);

  // Lấy id từ route.
  useEffect(() => {
    if (location.hash) {
      const { id } = parse(location.hash, { parseNumbers: true });
      if (id) {
        dispatch(rewardRuleAction.getRewardRule.request({ id }));
      }
    }
  }, []);

  // Reset form nếu lấy được data.
  useEffect(() => {
    if (rewardRule) {
      reset({ ...formDefaultValues, ...rewardRule });
    }
  }, [rewardRule]);

  // Thông báo lấy data.
  useEffect(() => {
    if (getRewardRuleMessage.content) {
      const { type, content } = getRewardRuleMessage;
      if (type === MSG_TYPES.ERROR) {
        setGetRewardRuleError(true);
        toast(content, { type });
      } else {
        setGetRewardRuleError(false);
      }
    }
  }, [getRewardRuleMessage]);

  // Thông báo Add/Update.
  useEffect(() => {
    if (modifyRewardRuleMessage.content) {
      const { type, content } = modifyRewardRuleMessage;
      toast(content, { type });

      if (modifyRewardRuleMessage.type === MSG_TYPES.SUCCESS) {
        if (isAdd) {
          setOpenConfirm(true);
        } else if (rewardRule) {
          dispatch(
            rewardRuleAction.getRewardRule.request({ id: rewardRule.id })
          );
        }
      }
    }
  }, [modifyRewardRuleMessage]);

  const getInvoiceTypes = async () => {
    const { response, success } = await invoiceServices.getInvoiceTypes();
    if (unmounted === false) {
      if (success) {
        setInvoiceTypes(response);
      } else {
        toast.error(
          response.message || 'Không lấy được thông tin Loại hóa đơn'
        );
      }
    }
  };

  const getPaygates = async () => {
    const { response, success } = await walletPaygateServices.getAllPaygates();
    if (unmounted === false) {
      if (success) {
        setPaygates(response);
      } else {
        toast.error(
          response.message || 'Không lấy được thông tin Cổng thanh toán'
        );
      }
    }
  };

  const getRewardTypes = async () => {
    const { response, success } = await couponServices.getRewardTypes();
    if (unmounted === false) {
      if (success) {
        setRewardTypes(response);
      } else {
        toast.error(
          response.message || 'Không lấy được thông tin Loại chương trình'
        );
      }
    }
  };

  const validateMore = () => {
    // Validate dữ liệu mà yup không thực hiện được.
    const { rule_created_from, rule_created_to } = getValues();

    if (rule_created_from !== null || rule_created_to !== null) {
      if (rule_created_from === null && isDateValid(rule_created_to)) {
        setError('rule_created_from', {
          type: 'required',
          message: resources.rewardRule.ruleCreatedFromIsRequired
        });
        return false;
      }

      if (isDateValid(rule_created_from) && rule_created_to === null) {
        setError('rule_created_to', {
          type: 'required',
          message: resources.rewardRule.ruleCreatedToIsRequired
        });
        return false;
      }

      if (isDateValid(rule_created_from) && isDateValid(rule_created_to)) {
        // Ngày bắt đầu lớn hơn hoặc bằng ngày kết thúc.
        if (compareDesc(rule_created_from, rule_created_to) <= 0) {
          setError('rule_created_from', {
            type: 'validate',
            message: resources.rewardRule.ruleCreatedFromIsMoreThanRuleCreatedTo
          });
          return false;
        }
      }
    }
    return true;
  };

  const onSubmit = e => {
    e.preventDefault();

    if (validateMore()) {
      handleSubmit(onSaveData)();
    }
  };

  const onSaveData = data => {
    let { rule_created_from, rule_created_to } = data;
    const body = { ...data };
    if (rule_created_from && rule_created_to) {
      body.rule_created_from = startOfDay(rule_created_from);
      body.rule_created_to = endOfDay(rule_created_to);
    }

    if (isAdd) {
      dispatch(rewardRuleAction.addRewardRule.request(body));
    } else {
      dispatch(rewardRuleAction.updateRewardRule.request(body));
    }
  };

  const onConfirmAdd = () => {
    reset({ ...formDefaultValues, is_add: isAdd });
    setOpenConfirm(false);
  };

  const onBackToList = () => {
    router.back();
  };

  const disabledSubmit = () => {
    if (isAdd) {
      return !isDirty;
    } else {
      return getRewardRuleError || (!getRewardRuleError && !isDirty);
    }
  };

  const renderRewardRuleGroup = () => (
    <List subheader={<ListSubheader sx={{ zIndex: 2 }}>Quy tắc</ListSubheader>}>
      <ListItem>
        <Controller
          name="rule_amounts"
          control={control}
          render={({ field }) => (
            <MultiInput
              {...field}
              sx={defaultSx}
              isNumber
              isCurrency
              label="Số tiền"
              size={defaultSize}
            />
          )}
        />
      </ListItem>

      <ListItem>
        <FormControl fullWidth sx={defaultSx} size={defaultSize}>
          <InputLabel id="rule_invoice_types_label">Loại hóa đơn</InputLabel>
          <Controller
            name="rule_invoice_types"
            control={control}
            render={({ field }) => (
              <MultiSelect
                {...field}
                labelId="rule_invoice_types_label"
                label="Loại hóa đơn"
                data={invoiceTypes}
              />
            )}
          />
        </FormControl>
      </ListItem>

      <ListItem>
        <FormControl fullWidth sx={defaultSx} size={defaultSize}>
          <InputLabel id="rule_paygates_label">Cổng thanh toán</InputLabel>
          <Controller
            name="rule_paygates"
            control={control}
            render={({ field }) => (
              <MultiSelect
                {...field}
                labelId="rule_paygates_label"
                label="Cổng thanh toán"
                data={paygates}
              />
            )}
          />
        </FormControl>
      </ListItem>

      <ListItem>
        <Controller
          name="rule_service_codes"
          control={control}
          render={({ field }) => (
            <MultiInput
              {...field}
              sx={defaultSx}
              isNumber={false}
              label="Mã dịch vụ"
              size={defaultSize}
              inputProps={{ maxLength: 36 }}
            />
          )}
        />
      </ListItem>

      <ListItem>
        <Controller
          name="rule_service_pattern"
          control={control}
          render={({ field }) => (
            <FormGroup sx={defaultSx}>
              <FormControlLabel
                control={<Checkbox {...field} checked={field.value} />}
                label="Pattern dịch vụ"
              />
            </FormGroup>
          )}
        />
      </ListItem>

      <ListItem>
        <Stack direction="row" gap={1} sx={defaultSx}>
          <Controller
            name="rule_quantity_from"
            control={control}
            render={({ field }) => (
              <NumberInput
                {...field}
                label="Giá trị từ"
                size={defaultSize}
                error={!!errors.rule_quantity_from}
                helperText={errors.rule_quantity_from?.message}
              />
            )}
          />

          <Controller
            name="rule_quantity_to"
            control={control}
            render={({ field }) => (
              <NumberInput
                {...field}
                label="đến"
                size={defaultSize}
                error={!!errors.rule_quantity_to}
                helperText={errors.rule_quantity_to?.message}
              />
            )}
          />
        </Stack>
      </ListItem>

      <ListItem>
        <Stack direction="row" gap={1} sx={defaultSx}>
          <Controller
            name="rule_created_from"
            control={control}
            render={({ field }) => (
              <DatePicker
                {...field}
                label="Ngày tạo từ"
                inputFormat={defaultDateFormat}
                mask={defaultDateMask}
                renderInput={params => (
                  <TextField
                    {...params}
                    size={defaultSize}
                    sx={defaultSx}
                    error={!!errors.rule_created_from}
                    helperText={errors.rule_created_from?.message}
                  />
                )}
              />
            )}
          />

          <Controller
            name="rule_created_to"
            control={control}
            render={({ field }) => (
              <DatePicker
                {...field}
                label="đến"
                inputFormat={defaultDateFormat}
                mask={defaultDateMask}
                renderInput={params => (
                  <TextField
                    {...params}
                    size={defaultSize}
                    sx={defaultSx}
                    error={!!errors.rule_created_to}
                    helperText={errors.rule_created_to?.message}
                  />
                )}
              />
            )}
          />
        </Stack>
      </ListItem>
    </List>
  );

  const renderRewardGroup = () => (
    <List
      subheader={
        <ListSubheader sx={{ zIndex: 2 }}>Chương trình thưởng</ListSubheader>
      }
    >
      <ListItem>
        <FormControl fullWidth sx={defaultSx} size={defaultSize}>
          <InputLabel id="reward_type_id_label">Loại chương trình</InputLabel>
          <Controller
            name="reward_type_id"
            control={control}
            render={({ field }) => (
              <>
                <Select
                  {...field}
                  labelId="reward_type_id_label"
                  label="Loại chương trình"
                  error={!!errors.reward_type_id}
                >
                  {rewardTypes.map(item => (
                    <MenuItem key={item.id} value={item.id}>
                      {item.name}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText error={!!errors.reward_type_id}>
                  {errors.reward_type_id?.message}
                </FormHelperText>
              </>
            )}
          />
        </FormControl>
      </ListItem>

      <ListItem>
        <Controller
          name="reward_amounts"
          control={control}
          render={({ field }) => (
            <MultiInput
              {...field}
              sx={defaultSx}
              isNumber
              isCurrency
              label="Số tiền"
              size={defaultSize}
            />
          )}
        />
      </ListItem>

      <ListItem>
        <Controller
          name="reward_percent"
          control={control}
          render={({ field }) => (
            <FormGroup sx={defaultSx}>
              <FormControlLabel
                control={<Checkbox {...field} checked={field.value} />}
                label="Tính theo phần trăm"
              />
            </FormGroup>
          )}
        />
      </ListItem>

      <ListItem>
        <Controller
          name="reward_multi_coupon"
          control={control}
          render={({ field }) => (
            <FormGroup sx={defaultSx}>
              <FormControlLabel
                control={<Checkbox {...field} checked={field.value} />}
                label="Khuyến mãi chung"
              />
            </FormGroup>
          )}
        />
      </ListItem>

      {watch('reward_multi_coupon') && (
        <ListItem>
          <Controller
            name="reward_multi_amount"
            control={control}
            render={({ field }) => (
              <NumberInput
                {...field}
                label="Số tiền khuyến mãi"
                size={defaultSize}
                sx={defaultSx}
                isCurrency
              />
            )}
          />
        </ListItem>
      )}

      <ListItem>
        <Controller
          name="reward_expiration_days"
          control={control}
          render={({ field }) => (
            <NumberInput
              {...field}
              label="Số ngày giới hạn"
              size={defaultSize}
              sx={defaultSx}
            />
          )}
        />
      </ListItem>
    </List>
  );

  return (
    <>
      <Head>
        <title>{`${resources.rewardRule.pageTitle} | ${pageTitle}`}</title>
      </Head>

      <MainContent>
        <Title name={pageTitle} />

        <form onSubmit={onSubmit}>
          <Stack spacing={defaultSpacing}>
            <FormControl fullWidth sx={defaultSx} size={defaultSize}>
              <InputLabel id="site_id_label">Website</InputLabel>
              <Controller
                name="site_id"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="site_id_label"
                    label="Website"
                    disabled={!isAdd}
                  >
                    {websites.map(item => (
                      <MenuItem key={item.value} value={item.value}>
                        {item.label}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>

            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Tên quy định"
                  size={defaultSize}
                  inputProps={{ maxLength: 150 }}
                  error={!!errors.name}
                  helperText={errors.name?.message}
                />
              )}
            />

            {/* Group Quy tắc. */}
            {renderRewardRuleGroup()}

            {/* Group Chương trình thưởng. */}
            {renderRewardGroup()}

            <FormControl fullWidth sx={defaultSx} size={defaultSize}>
              <InputLabel id="invoice_type_id_label">
                Mã loại hóa đơn
              </InputLabel>
              <Controller
                name="invoice_type_id"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="invoice_type_id_label"
                    label="Mã loại hóa đơn"
                  >
                    {invoiceTypes.map(item => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.name}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>

            <Controller
              name="limit_per_user"
              control={control}
              render={({ field }) => (
                <NumberInput
                  {...field}
                  label="Giới hạn về người sử dụng"
                  size={defaultSize}
                  sx={defaultSx}
                />
              )}
            />

            <Controller
              name="limit_max_amount"
              control={control}
              render={({ field }) => (
                <NumberInput
                  {...field}
                  label="Giới hạn về số tiền"
                  isCurrency
                  size={defaultSize}
                  sx={defaultSx}
                />
              )}
            />

            <Controller
              name="publish"
              control={control}
              render={({ field }) => (
                <FormGroup sx={defaultSx}>
                  <FormControlLabel
                    control={<Checkbox {...field} checked={field.value} />}
                    label="Công khai"
                  />
                </FormGroup>
              )}
            />

            <Controller
              name="message"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Thông điệp"
                  size={defaultSize}
                  sx={defaultSx}
                />
              )}
            />

            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Mô tả"
                  size={defaultSize}
                  sx={defaultSx}
                />
              )}
            />

            {!isAdd && (
              <>
                <Controller
                  name="created_by"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Người tạo"
                      size={defaultSize}
                      sx={defaultSx}
                      disabled
                    />
                  )}
                />

                <Controller
                  name="updated_by"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Người cập nhật"
                      size={defaultSize}
                      sx={defaultSx}
                      disabled
                    />
                  )}
                />
              </>
            )}
          </Stack>

          <Stack spacing={defaultSpacing} direction="row" mt={3}>
            <LoadingButton
              type="submit"
              variant="outlined"
              loading={loading}
              disabled={disabledSubmit()}
            >
              Lưu
            </LoadingButton>

            <Button variant="outlined" onClick={onBackToList}>
              Quay lại danh sách
            </Button>
          </Stack>
        </form>

        <Confirmation
          title="Xác nhận tiếp tục thêm mới"
          content={`Chọn "Xác nhận" để tiếp tục thêm mới, "Hủy" để quay về danh sách`}
          onConfirm={onConfirmAdd}
          onCancel={onBackToList}
          open={openConfirm}
        />
      </MainContent>
    </>
  );
};

export default RewardRule;
