import {
  Checkbox,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField
} from '@mui/material';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { couponAction } from 'redux/actions';
import { resources } from 'resources';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { parse } from 'query-string';
import {
  BackdropLoading,
  CollapseList,
  CollapseListItem,
  Confirmation,
  CustomButton,
  NumberInput,
  PhoneInput
} from 'components/common';
import {
  defaultDateFormat,
  formatDateTime,
  MSG_TYPES,
  phonePattern
} from 'utils';
import { couponServices, invoiceServices, userServices } from 'services';
import { BreadCrumb, Page } from 'components/layout/common';
import { addDays, differenceInDays, endOfDay } from 'date-fns';

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: '100%', background: 'white' };
const collapseWitdh = ' 500px';

const site_id = +(process.env.SITE_ID || 1);

const siteIds = [
  { label: 'Muaban.net', value: 1 },
  { label: 'Vieclam.net', value: 3 }
];

const formDefaultValues = {
  site_id,
  user_id: 0,
  reward_id: '',
  reward_type_id: '',
  reward_rule_id: '',
  invoice_type_id: '',
  phone: '',
  code: '',
  refer_code: '',
  amount: 0,
  is_actived: false,
  description: '',
  is_percent: false,
  is_multi: false,
  create_quantity: 0,
  expire_quantity: 0,
  expired_at: null
};

// Tham khảo mô tả validation: https://jira-dev.muaban.net/browse/MBN-5734.
const schema = yup
  .object({
    reward_id: yup.number().typeError(resources.coupon.rewardIdIsRequired),
    reward_type_id: yup
      .number()
      .typeError(resources.coupon.rewardTypeIdIsRequired),
    phone: yup.string().when('is_multi', {
      is: false,
      then: s =>
        s
          .required(resources.common.phoneIsRequired)
          .matches(phonePattern, resources.common.phoneIsInvalidLength)
    }),
    create_quantity: yup
      .number()
      .typeError(resources.coupon.createQuantityIsRequired)
      .when('is_add', {
        is: true,
        then: s => s.moreThan(0, resources.coupon.createQuantityIsInvalid)
      }),
    expire_quantity: yup
      .number()
      .typeError(resources.coupon.expiredQuantityIsRequired)
      .moreThan(0, resources.coupon.expiredQuantityIsInvalid),
    code: yup.string().when('is_multi', {
      is: true,
      then: s => s.required(resources.coupon.codeIsRequired)
    }),
    amount: yup
      .number()
      .typeError(resources.coupon.amountIsRequired)
      .when('is_percent', {
        is: true,
        then: s =>
          s
            .moreThan(0, resources.coupon.amountIsInvalidPercentage)
            .max(100, resources.coupon.amountIsInvalidPercentage)
      }),
    user_id: yup.number().when('is_multi', {
      is: false,
      then: s => s.moreThan(0, resources.coupon.userNotFound)
    })
  })
  .required();

const Coupon = ({ isAdd }) => {
  const router = useRouter();
  const dispatch = useDispatch();

  const { loading, message: modifyCouponMessage } = useSelector(
    state => state.coupon.modifyCoupon
  );
  const { coupon, message: getCouponMessage } = useSelector(
    state => state.coupon.getCoupon
  );

  const [pageTitle] = useState(
    isAdd ? resources.coupon.addPageTitle : resources.coupon.updatePageTitle
  );
  const [getCouponError, setGetCouponError] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [showMulti, setShowMulti] = useState(false);
  const [showInvoiceType, setShowInvoiceType] = useState(false);
  const [user, setUser] = useState(null);
  const [getUserLoading, setGetUserLoading] = useState(false);
  const [rewards, setRewards] = useState([]);
  const [rewardRules, setRewardRules] = useState([]);
  const [rewardTypes, setRewardTypes] = useState([]);
  const [invoiceTypes, setInvoiceTypes] = useState([]);
  const [unmounted, setUnmounted] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    getValues,
    setError,
    clearErrors,
    watch,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues: { ...formDefaultValues, is_add: isAdd },
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  // Clear all when unmount.
  useEffect(() => {
    return () => {
      setUnmounted(true);
      dispatch(couponAction.clearAllModifyCoupon());
    };
  }, []);

  // Thông tin chương trình thưởng, loại mã thưởng, quy định.
  useEffect(() => {
    getRewardTypes();
    getInvoiceTypes();
  }, []);

  useEffect(() => {
    getRewardsBySite();
    getRewardRulesBySite();
  }, [watch('site_id')]);

  // Lấy id từ route.
  useEffect(() => {
    if (location.hash) {
      const { id } = parse(location.hash, { parseNumbers: true });
      if (id) {
        dispatch(couponAction.getCoupon.request({ id }));
      }
    }
  }, []);

  // Reset form nếu lấy được data.
  useEffect(() => {
    if (coupon) {
      const rewardRule = rewardRules.find(r => r.id === coupon.reward_rule_id);
      // Coupon hiện k cho phép sửa, nếu chưa chọn Reward rule thì
      // tính số ngày tạo sẽ dựa vào thời gian tạo của coupon. Nếu cho phép sửa coupon
      // cần update lại logic phần này.
      const start_date = rewardRule?.rule_created_from
        ? new Date(rewardRule.rule_created_from)
        : new Date(coupon.created);

      const expire_quantity =
        differenceInDays(
          endOfDay(new Date(coupon.expired_at)),
          endOfDay(start_date)
        ) + 1;
      reset({
        ...formDefaultValues,
        ...coupon,
        expire_quantity,
        is_add: false
      });
      // Nếu có thông tin phone, gọi api lấy thông tin.
      if (coupon.phone) {
        getUserByPhone(coupon.phone);
      }
    }
  }, [coupon, rewardRules]);

  // Thông báo lấy data.
  useEffect(() => {
    if (getCouponMessage.content) {
      const { type, content } = getCouponMessage;
      if (type === MSG_TYPES.ERROR) {
        setGetCouponError(true);
        toast(content, { type });
      } else {
        setGetCouponError(false);
      }
    }
  }, [getCouponMessage]);

  // Thông báo Add/Update.
  useEffect(() => {
    if (modifyCouponMessage.content) {
      const { type, content } = modifyCouponMessage;
      toast(content, { type });

      if (modifyCouponMessage.type === MSG_TYPES.SUCCESS) {
        if (isAdd) {
          setOpenConfirm(true);
        } else if (coupon) {
          dispatch(couponAction.getCoupon.request({ id: coupon.id }));
        }
      }
    }
  }, [modifyCouponMessage]);

  useEffect(() => {
    // Nếu checkbox is_multi checked, Số lượng sẽ bị disabled và giá trị là 1.
    if (watch('is_multi')) {
      setValue('create_quantity', 1);
    }
  }, [watch('is_multi')]);

  // Nếu chọn reward_rule.reward_multi_coupon == false thì cần uncheck is_multi
  // để hoạt động đúng.
  useEffect(() => {
    if (!showMulti) {
      setValue('is_multi', false);
    }
  }, [showMulti]);

  useEffect(() => {
    if (isAdd) {
      const { expire_quantity, reward_rule_id } = watch();
      const rewardRule = rewardRules.find(r => r.id === reward_rule_id);

      if (expire_quantity > 0) {
        const start_date = rewardRule?.rule_created_from
          ? new Date(rewardRule.rule_created_from)
          : new Date();
        const expired_at = endOfDay(addDays(start_date, expire_quantity - 1));

        setValue('expired_at', expired_at);
      }
    }
  }, [watch('expire_quantity'), watch('reward_rule_id'), rewardRules]);

  useEffect(() => {
    if (isAdd) {
      const rewardRuleId = watch('reward_rule_id');
      const rewardRule = rewardRules.find(r => r.id === rewardRuleId);
      if (rewardRule) {
        setValue('is_percent', rewardRule.reward_percent);
      }
    }
  }, [watch('reward_rule_id'), rewardRules]);

  const getRewardTypes = async () => {
    const { response, success } = await couponServices.getRewardTypes();
    if (unmounted === false) {
      if (success) {
        setRewardTypes(response);
      } else {
        toast.error(
          response.message || 'Không lấy được thông tin Loại mã thưởng'
        );
      }
    }
  };

  const getRewardsBySite = async () => {
    const params = { site_id: watch('site_id') };
    const { response, success } = await couponServices.getRewardsBySite(params);
    if (unmounted === false) {
      if (success) {
        setRewards(response);
      } else {
        toast.error(
          response.message || 'Không lấy được thông tin Chương trình thưởng'
        );
      }
    }
  };

  const getRewardRulesBySite = async () => {
    const params = { site_id: watch('site_id') };
    const { response, success } = await couponServices.getRewardRulesBySite(
      params
    );
    if (unmounted === false) {
      if (success) {
        setRewardRules(response);
      } else {
        toast.error(
          response.message || 'Không lấy được thông tin Quy tắc thưởng'
        );
      }
    }
  };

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

  const setValues = (values = {}) =>
    Object.entries(values).forEach(([key, value]) =>
      setValue(key, value, { shouldDirty: true, shouldValidate: true })
    );

  const onSubmit = data => {
    if (isAdd) {
      dispatch(couponAction.addCoupon.request(data));
    } else {
      // dispatch(couponAction.updateCoupon.request(data));
    }
  };

  const onConfirmAdd = () => {
    reset({ ...formDefaultValues, is_add: isAdd });
    setUser(null);
    setOpenConfirm(false);
  };

  const onBackToList = () => {
    router.back();
  };

  const disabledSubmit = () => {
    if (isAdd) {
      return !isDirty;
    } else {
      return true;
    }
  };

  const getUserByPhone = async phone => {
    if (phonePattern.test(phone) && (!user || user.phone !== phone)) {
      setGetUserLoading(true);

      const { success, response } = await userServices.getByPhone({ phone });
      if (success) {
        setUser(response);
        setValue('user_id', response.id);
        clearErrors(['phone', 'user_id']);
      } else {
        setUser(null);
        setValue('user_id', 0);
        setError('phone', { type: 'custom', message: response.message });
      }

      setGetUserLoading(false);
    }
  };

  const onPhoneBlur = () => {
    const phone = getValues('phone');
    if (phone === '') {
      setUser(null);
      setValue('user_id', 0);
      clearErrors(['phone', 'user_id']);
    } else {
      getUserByPhone(phone);
    }
  };

  const isPhoneError = () => !!(errors.phone || errors.user_id);

  /**
   * Do phone có 2 loại lỗi, sđt và user_id (gọi từ api) nên cần yup validate cho user_id.
   * Nếu có lỗi thì hiển thị theo thứ tự: phone > user_id. Nếu không thì hiển thị user.name.
   */
  const getPhoneHelperText = () =>
    errors.phone?.message || errors.user_id?.message || user?.name;

  const is_percent = watch('is_percent');
  // isMulti là value của check_box is_multi.
  const isMulti = watch('is_multi');

  const expired_at = watch('expired_at');
  const expireQuantityHelperText =
    errors.expire_quantity?.message ||
    (expired_at ? formatDateTime(expired_at, defaultDateFormat) : '');

  return (
    <>
      <Head>
        <title>{`${resources.coupon.pageTitle} | ${pageTitle}`}</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page BreadcrumbRender={<BreadCrumb options={[{ label: pageTitle }]} />}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={defaultSpacing} sx={{ maxWidth: 500 }}>
            <FormControl
              fullWidth
              size={defaultSize}
              sx={defaultSx}
              disabled={!isAdd}
            >
              <InputLabel id="site_id_label">Website</InputLabel>
              <Controller
                name="site_id"
                control={control}
                render={({ field }) => (
                  <Select {...field} labelId="site_id_label" label="Website">
                    {siteIds.map(item => (
                      <MenuItem key={item.value} value={item.value}>
                        {item.label}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>

            <FormControl
              fullWidth
              size={defaultSize}
              sx={defaultSx}
              disabled={!isAdd}
            >
              <InputLabel id="reward_id_label">Chương trình thưởng</InputLabel>
              <Controller
                name="reward_id"
                control={control}
                render={({ field }) => (
                  <>
                    <Select
                      {...field}
                      labelId="reward_id_label"
                      label="Chương trình thưởng"
                      error={!!errors.reward_id}
                    >
                      {rewards.map(item => (
                        <MenuItem key={item.id} value={item.id}>
                          {item.name}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.reward_id && (
                      <FormHelperText error={!!errors.reward_id}>
                        {errors.reward_id?.message}
                      </FormHelperText>
                    )}
                  </>
                )}
              />
            </FormControl>

            <FormControl
              fullWidth
              size={defaultSize}
              sx={defaultSx}
              disabled={!isAdd}
            >
              <InputLabel id="reward_rule_id_label">Quy tắc thưởng</InputLabel>
              <Controller
                name="reward_rule_id"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="reward_rule_id_label"
                    label="Quy tắc thưởng"
                  >
                    {rewardRules.map(item => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.name}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>

            <CollapseList
              title="Thông tin nhận mã thưởng"
              maxWidth={collapseWitdh}
            >
              <CollapseListItem>
                <Controller
                  name="is_multi"
                  control={control}
                  render={({ field }) => (
                    <FormGroup>
                      <FormControlLabel
                        control={<Checkbox {...field} checked={field.value} />}
                        disabled={!isAdd}
                        label="Áp dụng mã thưởng cho tất cả"
                      />
                    </FormGroup>
                  )}
                />
              </CollapseListItem>

              <CollapseListItem>
                {isMulti ? (
                  <Controller
                    key="code"
                    name="code"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        sx={defaultSx}
                        label="Mã thưởng"
                        size={defaultSize}
                        error={!!errors.code}
                        helperText={errors.code?.message}
                        disabled={!isAdd}
                      />
                    )}
                  />
                ) : (
                  <FormControl sx={{ width: '100%' }}>
                    <Controller
                      name="phone"
                      key="phone"
                      control={control}
                      render={({ field }) => (
                        <PhoneInput
                          {...field}
                          sx={defaultSx}
                          label="Cá nhân được sử dụng mã thưởng (số điện thoại)"
                          size={defaultSize}
                          error={isPhoneError()}
                          helperText={getPhoneHelperText()}
                          onBlur={onPhoneBlur}
                          loading={getUserLoading}
                          disabled={!isAdd}
                        />
                      )}
                    />
                  </FormControl>
                )}
              </CollapseListItem>
            </CollapseList>

            <CollapseList title="Thông tin mã thưởng" maxWidth={collapseWitdh}>
              {/* Chỉ hiển thị Số lượng khi Thêm mới. Disable nếu checkbox is_multi checked. */}
              {isAdd && (
                <CollapseListItem>
                  <Controller
                    name="create_quantity"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        type="number"
                        sx={defaultSx}
                        label="Số lượng"
                        size={defaultSize}
                        disabled={isMulti}
                        error={!!errors.create_quantity}
                        helperText={errors.create_quantity?.message}
                      />
                    )}
                  />
                </CollapseListItem>
              )}

              <CollapseListItem>
                <Stack direction="row" spacing={1} sx={defaultSx}>
                  <FormControl
                    fullWidth
                    size={defaultSize}
                    sx={{ width: '50%' }}
                    disabled={!isAdd}
                  >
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
                          {errors.reward_type_id && (
                            <FormHelperText error={!!errors.reward_type_id}>
                              {errors.reward_type_id?.message}
                            </FormHelperText>
                          )}
                        </>
                      )}
                    />
                  </FormControl>

                  <Controller
                    name="is_percent"
                    control={control}
                    render={({ field }) => (
                      <FormGroup>
                        <FormControlLabel
                          disabled={!isAdd}
                          control={
                            <Checkbox {...field} checked={field.value} />
                          }
                          label="Sử dụng %"
                        />
                      </FormGroup>
                    )}
                  />
                </Stack>
              </CollapseListItem>

              <CollapseListItem>
                <Controller
                  name="amount"
                  control={control}
                  render={({ field }) => (
                    <NumberInput
                      {...field}
                      sx={defaultSx}
                      label="Giá trị"
                      size={defaultSize}
                      isCurrency={!is_percent}
                      suffix={is_percent ? ' %' : ''}
                      error={!!errors.amount}
                      helperText={errors.amount?.message}
                      disabled={!isAdd}
                    />
                  )}
                />
              </CollapseListItem>

              <CollapseListItem>
                <Controller
                  name="expire_quantity"
                  control={control}
                  render={({ field }) => (
                    <NumberInput
                      {...field}
                      sx={defaultSx}
                      label="Số ngày sử dụng mã thưởng"
                      size={defaultSize}
                      error={!!errors.expire_quantity}
                      helperText={expireQuantityHelperText}
                      disabled={!isAdd}
                      showFormattedValue={false}
                    />
                  )}
                />
              </CollapseListItem>
            </CollapseList>

            {showInvoiceType && (
              <FormControl
                fullWidth
                size={defaultSize}
                sx={defaultSx}
                disabled={!isAdd}
              >
                <InputLabel id="invoice_type_id_label">Loại hóa đơn</InputLabel>
                <Controller
                  name="invoice_type_id"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      labelId="invoice_type_id_label"
                      label="Loại hóa đơn"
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
            )}

            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  multiline
                  minRows={3}
                  sx={defaultSx}
                  label="Chú thích"
                  size={defaultSize}
                  disabled={!isAdd}
                />
              )}
            />

            <Controller
              name="is_actived"
              control={control}
              render={({ field }) => (
                <FormGroup>
                  <FormControlLabel
                    disabled={!isAdd}
                    control={<Checkbox {...field} checked={field.value} />}
                    label="Áp dụng"
                  />
                </FormGroup>
              )}
            />

            <Stack
              spacing={defaultSpacing}
              direction="row"
              mt={3}
              justifyContent="space-between"
            >
              <CustomButton
                content={isAdd ? 'Thêm mới' : 'Lưu'}
                theme={isAdd ? 'buttonCreateSm' : 'buttonUpdateSm'}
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

export { Coupon };
