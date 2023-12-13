import {
  Checkbox,
  Chip,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  InputLabel,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Stack,
  TextField
} from '@mui/material';
import { BreadCrumb, Page } from 'components/layout/common';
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
import { DatePicker } from '@mui/lab';
import {
  defaultDateFormat,
  defaultDateMask,
  formatDateTime,
  isDateValid,
  MSG_TYPES,
  RewardCouponLaterStatus,
  websites
} from 'utils';
import { parse } from 'query-string';
import {
  BackdropLoading,
  CollapseList,
  CollapseListItem,
  Confirmation,
  CustomButton,
  MultiNumber,
  MultiSelect,
  NumberInput,
  SpecificValueRange
} from 'components/common';
import {
  couponServices,
  invoiceServices,
  serviceServices,
  walletPaygateServices
} from 'services';
import {
  addDays,
  compareDesc,
  differenceInDays,
  endOfDay,
  startOfDay
} from 'date-fns';
import { seoAction } from 'redux/actions';

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: '100%', background: 'white' };
const collapseWitdh = '500px';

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
  rule_created_from: new Date(),
  rule_created_to: endOfDay(new Date()),
  reward_type_id: '',
  reward_amounts: [],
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
  updated: '',
  reward_coupon_later: RewardCouponLaterStatus.PreUsed,
  reward_percent: false,
  rule_categories: []
};

const RewardRule = ({ isAdd }) => {
  const router = useRouter();
  const dispatch = useDispatch();

  const { pageInitial, getCategoryConfig } = useSelector(state => state.seo);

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
  const [services, setServices] = useState([]);
  const [unmounted, setUnmounted] = useState(false);

  const [categoryConfig, setCategoryConfig] = useState({});
  const [parentGroup, setParentGroup] = useState([]);
  const [parentChoice, setParentChoice] = useState(null);
  const [childrenGroup, setChildrenGroup] = useState([]);
  const [childrenChoice, setChildrenChoice] = useState([]);
  const [parentGroupSelected, setParentGroupSelected] = useState([]);

  const [rewardExpirationDaysHelperText, setRewardExpirationDaysHelperText] =
    useState('');

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    setValue,
    watch,
    setError,
    clearErrors,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues: formDefaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  const reward_percent = watch('reward_percent');

  // Clear all when unmount.
  useEffect(() => {
    return () => {
      setUnmounted(true);
      dispatch(rewardRuleAction.clearAllModifyRewardRule());
    };
  }, []);

  // Lấy id từ route.
  useEffect(() => {
    if (location.hash) {
      const { id } = parse(location.hash, { parseNumbers: true });
      if (id) {
        dispatch(rewardRuleAction.getRewardRule.request({ id }));
      }
    }
    dispatch(seoAction.getCategoryConfig.request());
    dispatch(seoAction.getPageInitial.request({ site_id: 1 }));
  }, []);

  // Gọi api lấy data cho Select.
  useEffect(() => {
    getPaygates();
    getRewardTypes();
    getInvoiceTypes();
    getServices();
  }, []);

  // Reset form nếu lấy được data.
  useEffect(() => {
    if (rewardRule) {
      const reward_coupon_later = rewardRule.reward_coupon_later
        ? RewardCouponLaterStatus.LaterUsed
        : RewardCouponLaterStatus.PreUsed;
      reset({ ...formDefaultValues, ...rewardRule, reward_coupon_later });
    }
  }, [rewardRule]);

  useEffect(() => {
    let categoryConfigTemp;
    let parentGroup = [];
    let parentGroupChoiced = [];
    let childrenChoice = [];
    if (getCategoryConfig?.result) {
      categoryConfigTemp = getCategoryConfig.result;
      delete categoryConfigTemp[Object.keys(categoryConfigTemp)[0]];
      setCategoryConfig(categoryConfigTemp);
      Object.entries(categoryConfigTemp).forEach(([key, value]) => {
        if (value.parent == 0) {
          parentGroup.push(value);
        } else if (
          value.parent !== 0 &&
          getValues('rule_categories').filter(id => id === value.id).length > 0
        ) {
          childrenChoice.push(value);
        }
      });
      setParentGroup(parentGroup);
      setChildrenChoice(childrenChoice);

      parentGroupChoiced = parentGroup
        .filter(item => getValues('rule_categories').indexOf(item.id) >= 0)
        .map(({ id }) => id);
      setParentGroupSelected(parentGroupChoiced);
    }
  }, [getCategoryConfig]);

  useEffect(() => {
    let idsChoice = getValues('rule_categories');
    let parentGroupChoiced = parentGroup
      .filter(item => idsChoice.indexOf(item.id) >= 0)
      .map(({ id }) => id);
    let idParentUnselected = parentGroupSelected.filter(
      id => idsChoice.indexOf(id) < 0
    )[0];

    if (idsChoice.indexOf(idParentUnselected) < 0) {
      setChildrenChoice(
        childrenChoice.filter(item => item.parent !== idParentUnselected)
      );
      if (parentChoice === idParentUnselected) {
        setParentChoice(null);
        setChildrenGroup([]);
      }
    }
    setParentGroupSelected(parentGroupChoiced);
  }, [watch('rule_categories')]);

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

  useEffect(() => {
    // Mã dùng trước sẽ disable Số ngày, số ngày hiển thị dựa trên Ngày kết thúc - Ngày bắt đầu.
    // Ngày kết thúc được chọn làm helperText cho input Số ngày.
    if (reward_coupon_later == RewardCouponLaterStatus.PreUsed) {
      const { rule_created_from, rule_created_to } = watch();
      const from = new Date(rule_created_from);
      const to = new Date(rule_created_to);
      const rewardExpirationDaysHelperText = formatDateTime(
        to,
        defaultDateFormat
      );

      const reward_expiration_days = differenceInDays(endOfDay(to), from) + 1;
      setValue('reward_expiration_days', reward_expiration_days);
      setRewardExpirationDaysHelperText(rewardExpirationDaysHelperText);
    }
  }, [
    reward_coupon_later,
    watch('rule_created_from'),
    watch('rule_created_to')
  ]);

  useEffect(() => {
    // Mã dùng sau sẽ enable Số ngày, tính toán lại helperText cho Số ngày.
    if (reward_coupon_later == RewardCouponLaterStatus.LaterUsed) {
      const reward_expiration_days = watch('reward_expiration_days');
      if (reward_expiration_days > 0) {
        const start_date =
          !isAdd && rewardRule ? new Date(rewardRule.created) : new Date();
        const expired_at = endOfDay(
          addDays(start_date, reward_expiration_days - 1)
        );
        const helperText = formatDateTime(expired_at, defaultDateFormat);
        setRewardExpirationDaysHelperText(helperText);
      } else {
        setRewardExpirationDaysHelperText('');
      }
    }
  }, [reward_coupon_later, watch('reward_expiration_days')]);

  // Function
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

  const getServices = async () => {
    const { response, success } = await serviceServices.getServices();
    if (unmounted === false) {
      if (success) {
        setServices(response);
      } else {
        toast.error(response.message || 'Không lấy được Danh sách mã dịch vụ');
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

  const validateDateTime = (rule_created_from, rule_created_to) => {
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

    clearErrors(['rule_created_from', 'rule_created_to']);
    return true;
  };

  const validateRuleAmounts = (rule_amounts, reward_amounts) => {
    if (rule_amounts.length !== reward_amounts.length) {
      setError('reward_amounts', {
        type: 'validate',
        message: resources.rewardRule.rewardAmountsLengthIsNotEqualRuleAmounts
      });
      return false;
    }

    return true;
  };

  const validateMore = () => {
    // Validate dữ liệu mà yup không thực hiện được.
    const { rule_created_from, rule_created_to, rule_amounts, reward_amounts } =
      getValues();

    // Ngày tháng.
    const dateValid = validateDateTime(rule_created_from, rule_created_to);

    // Độ dài 2 mảng giá trị khuyến mãi (rule_amounts, reward_amounts).
    const amountValid = validateRuleAmounts(rule_amounts, reward_amounts);

    return dateValid && amountValid;
  };

  const onSubmit = e => {
    e.preventDefault();
    let childGroup = [];
    if (childrenChoice.length > 0) {
      childGroup = childrenChoice.map(({ id }) => id);
    }
    let newArr = parentGroupSelected.concat(childGroup);
    setValue('rule_categories', newArr);
    if (validateMore()) {
      handleSubmit(onSaveData)();
    }
  };

  const onSaveData = data => {
    let { rule_created_from, rule_created_to, reward_coupon_later } = data;
    const body = {
      ...data,
      reward_coupon_later:
        reward_coupon_later == RewardCouponLaterStatus.LaterUsed
    };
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
    setChildrenGroup([]);
    setChildrenChoice([]);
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

  const handleChoiceParent = e => {
    setParentChoice(e.target.value);
    handleSetChildGroup(e.target.value);
  };

  const handleSetChildGroup = idParent => {
    let childGroup = [];
    if (getCategoryConfig?.result) {
      Object.entries(categoryConfig).forEach(([key, value]) => {
        if (value.parent === idParent) {
          childGroup.push(value);
        }
      });
      setChildrenGroup(childGroup);
    }
  };

  const handleChoiceChildren = e => {
    setChildrenChoice(e.target.value);
  };

  const reward_coupon_later = watch('reward_coupon_later');

  const renderRewardRuleGroup = () => (
    <CollapseList title="Những quy tắc cho mã thưởng" maxWidth={collapseWitdh}>
      <CollapseListItem>
        <FormControl fullWidth sx={defaultSx} size={defaultSize}>
          <InputLabel id="rule_invoice_types_label">
            Danh sách loại hóa đơn được áp dụng
          </InputLabel>
          <Controller
            name="rule_invoice_types"
            control={control}
            render={({ field }) => (
              <MultiSelect
                {...field}
                labelId="rule_invoice_types_label"
                label="Danh sách loại hóa đơn được áp dụng"
                data={invoiceTypes}
              />
            )}
          />
        </FormControl>
      </CollapseListItem>

      <CollapseListItem>
        <FormControl fullWidth sx={defaultSx} size={defaultSize}>
          <InputLabel id="rule_paygates_label">
            Danh sách cổng thanh toán được áp dụng
          </InputLabel>
          <Controller
            name="rule_paygates"
            control={control}
            render={({ field }) => (
              <MultiSelect
                {...field}
                labelId="rule_paygates_label"
                label="Danh sách cổng thanh toán được áp dụng"
                data={paygates}
              />
            )}
          />
        </FormControl>
      </CollapseListItem>

      <CollapseListItem>
        <FormControl fullWidth sx={defaultSx} size={defaultSize}>
          <InputLabel id="rule_service_codes_label">
            Danh sách mã dịch vụ được áp dụng
          </InputLabel>
          <Controller
            name="rule_service_codes"
            control={control}
            render={({ field }) => (
              <MultiSelect
                {...field}
                labelId="rule_service_codes_label"
                label="Danh sách mã dịch vụ được áp dụng"
                valueKey="code"
                data={services}
              />
            )}
          />
        </FormControl>
      </CollapseListItem>

      <CollapseListItem>
        <FormControl sx={{ width: '100%' }}>
          <Controller
            name="rule_amounts"
            control={control}
            render={({ field }) => (
              <MultiNumber
                {...field}
                sx={defaultSx}
                allowZero
                isCurrency
                label="Các khoảng tiền được áp dụng"
                size={defaultSize}
              />
            )}
          />
        </FormControl>
      </CollapseListItem>

      <CollapseListItem>
        <Stack direction="row" gap={1} sx={defaultSx}>
          <Controller
            name="rule_quantity_from"
            control={control}
            render={({ field }) => (
              <NumberInput
                {...field}
                label="Số ngày dịch vụ từ"
                size={defaultSize}
                sx={defaultSx}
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
                sx={defaultSx}
                error={!!errors.rule_quantity_to}
                helperText={errors.rule_quantity_to?.message}
              />
            )}
          />
        </Stack>
      </CollapseListItem>

      <CollapseListItem>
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
      </CollapseListItem>

      <CollapseListItem>
        <Controller
          name="rule_service_pattern"
          control={control}
          render={({ field }) => (
            <FormGroup>
              <FormControlLabel
                control={<Checkbox {...field} checked={field.value} />}
                label="Sử dụng service pattern"
              />
            </FormGroup>
          )}
        />
      </CollapseListItem>
    </CollapseList>
  );

  const renderRewardGroup = () => (
    <CollapseList title="Hình thức tạo mã thưởng" maxWidth={collapseWitdh}>
      <CollapseListItem>
        <Controller
          name="reward_coupon_later"
          control={control}
          render={({ field }) => (
            <RadioGroup {...field} row>
              <FormControlLabel
                value={RewardCouponLaterStatus.PreUsed}
                control={<Radio />}
                label="Mã dùng trước"
              />

              <FormControlLabel
                value={RewardCouponLaterStatus.LaterUsed}
                control={<Radio />}
                label="Mã dùng sau"
              />
            </RadioGroup>
          )}
        />
      </CollapseListItem>

      <CollapseListItem>
        <Stack direction="row" spacing={1} sx={defaultSx}>
          <FormControl fullWidth sx={{ width: '50%' }} size={defaultSize}>
            <InputLabel id="reward_type_id_label">Loại</InputLabel>
            <Controller
              name="reward_type_id"
              control={control}
              render={({ field }) => (
                <>
                  <Select
                    {...field}
                    labelId="reward_type_id_label"
                    label="Loại"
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

          <Controller
            name="reward_percent"
            control={control}
            render={({ field }) => (
              <FormGroup>
                <FormControlLabel
                  control={<Checkbox {...field} checked={field.value} />}
                  label="Sử dụng %"
                />
              </FormGroup>
            )}
          />
        </Stack>
      </CollapseListItem>

      <CollapseListItem>
        <FormControl sx={{ width: '100%' }}>
          <Controller
            name="reward_amounts"
            control={control}
            render={({ field }) => (
              <SpecificValueRange
                {...field}
                isPercentage={reward_percent}
                allowZero={!reward_percent}
                numberRange={watch('rule_amounts')}
                size={defaultSize}
                sx={defaultSx}
                error={!!errors.reward_amounts}
                helperText={
                  errors.reward_amounts?.message ||
                  '* Nhập số tiền ứng với khoản tiền được áp dụng'
                }
              />
            )}
          />
        </FormControl>
      </CollapseListItem>

      {watch('reward_multi_coupon') && (
        <CollapseListItem>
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
        </CollapseListItem>
      )}

      <CollapseListItem>
        <Controller
          name="reward_expiration_days"
          control={control}
          render={({ field }) => (
            <NumberInput
              {...field}
              label="Số ngày sử dụng mã thưởng"
              size={defaultSize}
              sx={defaultSx}
              disabled={reward_coupon_later == RewardCouponLaterStatus.PreUsed}
              helperText={rewardExpirationDaysHelperText}
              showFormattedValue={false}
            />
          )}
        />
      </CollapseListItem>

      {reward_coupon_later == RewardCouponLaterStatus.LaterUsed && (
        <CollapseListItem>
          <FormControl fullWidth sx={defaultSx} size={defaultSize}>
            <InputLabel id="invoice_type_id_label">
              Áp dụng cho loại hóa đơn dùng sau
            </InputLabel>
            <Controller
              name="invoice_type_id"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  labelId="invoice_type_id_label"
                  label="Áp dụng cho loại hóa đơn dùng sau"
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
        </CollapseListItem>
      )}

      <CollapseListItem>
        <Controller
          name="limit_per_user"
          control={control}
          render={({ field }) => (
            <NumberInput
              {...field}
              label="Số lần sử dụng mã thưởng cho 1 tài khoản"
              size={defaultSize}
              sx={defaultSx}
            />
          )}
        />
      </CollapseListItem>

      <CollapseListItem>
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
      </CollapseListItem>
    </CollapseList>
  );

  const renderCategoryRewardRuleGroup = () => (
    <CollapseList
      title="Chuyên mục cho quy tắc thưởng"
      maxWidth={collapseWitdh}
    >
      <CollapseListItem>
        <FormControl fullWidth sx={defaultSx} size={defaultSize}>
          <InputLabel id="rule_categories_label">
            Chuyên mục cấp 1 được áp dụng
          </InputLabel>
          <Controller
            name="rule_categories"
            control={control}
            render={({ field }) => (
              <MultiSelect
                {...field}
                labelId="rule_categories_label"
                label="Chuyên mục cấp 1 được áp dụng"
                data={parentGroup}
              />
            )}
          />
        </FormControl>
      </CollapseListItem>

      <CollapseListItem>
        <Stack
          direction="column"
          spacing={defaultSpacing}
          mb={2}
          sx={{ width: '100%' }}
        >
          {getValues('rule_categories')?.length > 0 && (
            <FormControl fullWidth sx={defaultSx} size={defaultSize}>
              <InputLabel id="rule_categories_label">
                Chuyên mục cấp 1
              </InputLabel>
              <Select
                labelId="category"
                label="Chuyên mục cấp 1"
                size={defaultSize}
                value={parentChoice}
                onChange={e => handleChoiceParent(e)}
              >
                {getValues('rule_categories')?.length < 1 && (
                  <MenuItem key={0} value={0}>
                    <br />
                  </MenuItem>
                )}
                {getValues('rule_categories')?.map(id =>
                  parentGroup.map(item =>
                    item.id === id ? (
                      <MenuItem key={item.id} value={item.id}>
                        {item.name}
                      </MenuItem>
                    ) : null
                  )
                )}
              </Select>
            </FormControl>
          )}

          {(childrenGroup?.length || childrenChoice?.length) > 0 && (
            <FormControl fullWidth sx={defaultSx} size={defaultSize}>
              <InputLabel id="child_group_label">
                Chuyên mục cấp 2 được áp dụng
              </InputLabel>
              <Select
                label="Chuyên mục cấp 2 được áp dụng"
                value={childrenChoice}
                onChange={handleChoiceChildren}
                multiple
                renderValue={selected => (
                  <Stack flexWrap="wrap" direction="row" gap={0.5}>
                    {selected.map(value => {
                      const item = childrenChoice.find(p => p.id === value.id);
                      if (item)
                        return (
                          <Chip
                            key={value.id}
                            label={item.name}
                            variant="outlined"
                            color="success"
                          />
                        );
                      return null;
                    })}
                  </Stack>
                )}
              >
                {childrenGroup.map(item => (
                  <MenuItem key={item.id} value={item}>
                    {item.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
        </Stack>
      </CollapseListItem>
    </CollapseList>
  );

  return (
    <>
      <Head>
        <title>{`${resources.rewardRule.pageTitle} | ${pageTitle}`}</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page BreadcrumbRender={<BreadCrumb options={[{ label: pageTitle }]} />}>
        <form onSubmit={onSubmit}>
          <Stack spacing={defaultSpacing} mt={1} sx={{ maxWidth: 500 }}>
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
                  label="Tên quy tắc"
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

            {/* Group Chuyên mục cho quy tắc thưởng */}
            {renderCategoryRewardRuleGroup()}

            <Controller
              name="reward_multi_coupon"
              control={control}
              render={({ field }) => (
                <FormGroup>
                  <FormControlLabel
                    control={<Checkbox {...field} checked={field.value} />}
                    label="Áp dụng mã thưởng cho tất cả"
                  />
                </FormGroup>
              )}
            />
            <Controller
              name="publish"
              control={control}
              render={({ field }) => (
                <FormGroup>
                  <FormControlLabel
                    control={<Checkbox {...field} checked={field.value} />}
                    label="Áp dụng"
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
                  label="Nội dung gửi cho khách"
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
                  label="Ghi chú"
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

            <Stack
              spacing={defaultSpacing}
              direction="row"
              mt={2}
              justifyContent="space-between"
            >
              <CustomButton
                content={isAdd ? 'Thêm mới' : 'Lưu'}
                theme={isAdd ? 'buttonCreateSm' : ''}
                type="submit"
                disabled={disabledSubmit()}
              />

              <CustomButton
                content="Quay lại"
                theme="buttonBackSm"
                onClick={onBackToList}
              />
            </Stack>
          </Stack>
        </form>

        <Confirmation
          title="Xác nhận tiếp tục thêm mới"
          content={`Chọn "Xác nhận" để tiếp tục thêm mới, "Hủy" để quay về danh sách`}
          onConfirm={onConfirmAdd}
          onCancel={onBackToList}
          open={openConfirm}
        />
      </Page>
    </>
  );
};

export default RewardRule;
