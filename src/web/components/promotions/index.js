import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { resources } from 'resources';
import {
  defaultDateFormat,
  formatDateTime,
  MSG_TYPES,
  PromotionType,
  TemplateFileType,
  websites
} from 'utils';
import Head from 'next/head';
import {
  BackdropLoading,
  ComboBox,
  CustomButton,
  MoneyTextBox,
  NumberInput,
  SelectFilter,
  Textarea,
  UploadExcel
} from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import { Controller, useForm } from 'react-hook-form';
import { Checkbox, FormControlLabel, Stack, TextField } from '@mui/material';
import { couponAction, promotionsAction, templateAction } from 'redux/actions';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast } from 'react-toastify';
import { parse } from 'query-string';
import { DatePicker } from '@mui/lab';

const defaultSx = { width: '100%', background: 'white' };
const defaultSize = 'small';
const promotionDepositId = 61;
const promotionCouponId = 100;

const promotionTypesMuaBan = [
  { value: PromotionType.Deposit, label: 'Nạp khuyến mãi' },
  { value: PromotionType.CreateCoupon, label: 'Tạo mã thưởng' }
];

const promotionTypesMogi = [
  { value: PromotionType.Deposit, label: 'Nạp khuyến mãi' }
];

const siteOptions = [...websites];

const schema = yup.object().shape({
  site_id: yup.string().required('Bạn chưa chọn Website'),
  reward_id: yup
    .string()
    .nullable()
    .required('Bạn chưa chọn chương trình thưởng'),
  type_id: yup.string().required('Bạn chưa chọn loại'),
  mobile: yup
    .string()
    .required('Bạn chưa nhập Số điện thoại')
    .matches(/^0\d{9}$/, 'Số điện thoại phải 10 số và bắt đầu bằng số 0'),
  bonus: yup.number().typeError('Bạn chưa nhập số tiền thưởng'),
  is_coupon: yup.bool(),
  amount: yup
    .string()
    .when(['coupon_is_percent', 'is_coupon'], (couponIsPercent, is_coupon) => {
      if (couponIsPercent && is_coupon) {
        return yup
          .number()
          .typeError('Bạn chưa nhập giá trị mã thưởng')
          .max(99, 'Giá trị mã thưởng không được vượt quá 99%')
          .min(1, 'Giá trị mã thưởng phải lớn hơn 0%');
      } else if (!is_coupon) {
        return yup.number().typeError('Bạn chưa nhập số tiền');
      } else if (!couponIsPercent && is_coupon) {
        return yup
          .number()
          .typeError('Bạn chưa nhập giá trị mã thưởng')
          .min(1000, 'Số tiền phải lớn hơn 1.000đ');
      }
    })
});

const schemaAddMultiple = yup.object().shape({
  site_id: yup.string().required('Bạn chưa chọn Website'),
  reward_id: yup
    .string()
    .nullable()
    .required('Bạn chưa chọn chương trình thưởng'),
  type_id: yup.string().required('Bạn chưa chọn loại')
});

const defaultValues = {
  site_id: '',
  reward_id: '',
  type_id: '',
  mobile: '',
  bonus: 0,
  amount: 0,
  description: '',
  body_binary: '',
  is_used: false,
  coupon_expired_date: formatDateTime(new Date()),
  coupon_is_percent: false,
  is_coupon: false
};

const PromotionModify = ({ isAdd, isAddMultiple, isEdit }) => {
  const router = useRouter();
  const dispatch = useDispatch();

  const { promotion, loading, message } = useSelector(x => x.promotion);
  const { getRewards } = useSelector(x => x.coupon);
  const {
    getTemplate: { template }
  } = useSelector(s => s.template);

  const { rewards } = getRewards;

  const [file, setFile] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [templateId, setTemplateId] = useState();

  const {
    handleSubmit,
    control,
    setValue,
    reset,
    watch,
    formState: { errors },
    clearErrors
  } = useForm({
    defaultValues: defaultValues,
    resolver: !isAddMultiple
      ? yupResolver(schema)
      : yupResolver(schemaAddMultiple),
    mode: 'onBlur'
  });

  const { coupon_is_percent, type_id, amount, bonus, site_id } = watch();

  /** ---------------Effect--------------- */
  useEffect(() => {
    dispatch(couponAction.getRewards.request());

    return () => dispatch(couponAction.resetState);
  }, []);

  // Bỏ option [Tất cả] khi Add & Edit
  useEffect(() => {
    if (rewards) {
      rewards.shift();
    }
  }, [rewards]);

  // Set value của type_id khi site_id === 2
  useEffect(() => {
    if (site_id === 2) {
      setValue('type_id', PromotionType.Deposit);
    }
  }, [site_id]);

  // Get sample template
  useEffect(() => {
    if (templateId) {
      dispatch(templateAction.getTemplate.request({ id: templateId }));
    }
  }, [templateId]);

  useEffect(() => {
    if (template) {
      if (template.body_binary) {
        setTemplates([
          { type: TemplateFileType.Custom, data: template.body_binary }
        ]);
      }
    }
  }, [template]);

  // Set value mặc định của [Ngày hết hạn] là ngày hiện tại khi isAddMultiple = false
  useEffect(() => {
    if (!isAddMultiple) {
      setValue('coupon_expired_date', new Date());
    }
  }, []);

  // Get id from route to get promotion
  useEffect(() => {
    if (location.hash) {
      const { id } = parse(location.hash, { parseNumbers: true });
      if (id) {
        dispatch(promotionsAction.getPromotion.request({ id }));
      }
    }
  }, [location.hash]);

  useEffect(() => {
    if (promotion) {
      if (isEdit) {
        reset({ ...promotion });
      }
    }
  }, [promotion]);

  // Set coupon_is_percent = false when change type_id
  useEffect(() => {
    if (coupon_is_percent === true && !isEdit) {
      setValue('coupon_is_percent', false);
    }

    if (amount && !isEdit) {
      setValue('amount', 0);
    }

    if (bonus && !isEdit) {
      setValue('bonus', 0);
    }

    if (type_id === PromotionType.Deposit) {
      setValue('is_coupon', false);
      clearErrors(['amount', 'mobile', 'site_id', 'reward_id']);
    } else if (type_id === PromotionType.CreateCoupon) {
      setValue('is_coupon', true);
      clearErrors(['amount', 'mobile', 'site_id', 'reward_id']);
    }
  }, [type_id]);

  // Handle Message
  useEffect(() => {
    const { type, content } = message;
    if (type) {
      toast(content, { type });
      handleClean();
    }

    if (isAdd) {
      if (type === MSG_TYPES.SUCCESS) {
        reset({ ...defaultValues, coupon_expired_date: new Date() });
      }
    }

    if (isAddMultiple) {
      if (type === MSG_TYPES.SUCCESS) {
        reset({ ...defaultValues });
        setFile([]);
      }
    }
  }, [message.type]);

  // Clean message
  useEffect(() => {
    return () => handleClean();
  }, []);

  /** ----------------Function---------------- */
  const onSubmit = data => {
    if (isEdit) {
      dispatch(promotionsAction.editPromotion.request(data));
    } else if (isAdd) {
      dispatch(promotionsAction.addPromotion.request(data));
    } else if (isAddMultiple) {
      dispatch(
        promotionsAction.addPromotionMultiple.request({
          ...data,
          body_binary: file[0]
        })
      );
    }
  };

  const handleClean = () => {
    dispatch(promotionsAction.cleanMessage());
  };

  const onFileChange = files => {
    setFile(files);
  };

  const onAddMultiple = () => {
    router.push({ pathname: '/promotions/add-multiple' });
  };

  const onAdd = () => {
    router.push({ pathname: '/promotions/add' });
  };

  const handleChangeType = (e, field) => {
    if (e == PromotionType.Deposit) {
      setTemplateId(promotionDepositId);
    } else if (e == PromotionType.CreateCoupon) {
      setTemplateId(promotionCouponId);
    }
    field.onChange(e);
  };

  return (
    <>
      <Head>
        <title>
          {isAdd
            ? `${resources.promotion.addPageTitle}`
            : isAddMultiple
            ? `${resources.promotion.addMultiplePageTitle}`
            : isEdit
            ? `${resources.promotion.updatePageTitle}`
            : ''}
        </title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={
              isAdd
                ? [{ label: resources.promotion.addPageTitle }]
                : isAddMultiple
                ? [{ label: resources.promotion.addMultiplePageTitle }]
                : isEdit
                ? [{ label: resources.promotion.updatePageTitle }]
                : ''
            }
          />
        }
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={{ xs: 1, sm: 2, md: 2 }} maxWidth={500}>
            {isAdd ? (
              <CustomButton
                content="Thêm mới đồng loạt"
                theme="buttonCreateSm"
                onClick={onAddMultiple}
              />
            ) : isAddMultiple ? (
              <CustomButton
                content="Thêm mới"
                theme="buttonBackSm"
                onClick={onAdd}
              />
            ) : (
              ''
            )}
            {!isEdit && (
              <>
                <Controller
                  name="site_id"
                  control={control}
                  render={({ field }) => (
                    <SelectFilter
                      {...field}
                      label="Website"
                      dataSource={siteOptions}
                      sx={defaultSx}
                      size={defaultSize}
                      error={!!errors.site_id}
                      errorMessage={errors.site_id?.message}
                    />
                  )}
                />

                <Controller
                  name="reward_id"
                  control={control}
                  render={({ field }) => (
                    <ComboBox
                      {...field}
                      labelAttribute="name"
                      valueAttribute="id"
                      options={rewards}
                      label="Chương trình thưởng"
                      isOptionEqualToValue={(option, value) =>
                        option.id === value.id
                      }
                      sx={defaultSx}
                      size={defaultSize}
                      error={!!errors?.reward_id}
                      helperText={
                        errors.reward_id ? errors.reward_id?.message : ''
                      }
                    />
                  )}
                />

                <Controller
                  name="type_id"
                  control={control}
                  render={({ field }) => (
                    <SelectFilter
                      {...field}
                      label="Loại"
                      dataSource={
                        site_id === 2
                          ? promotionTypesMogi
                          : promotionTypesMuaBan
                      }
                      onChange={e => handleChangeType(e, field)}
                      sx={defaultSx}
                      size={defaultSize}
                      error={!!errors.type_id}
                      errorMessage={errors.type_id?.message}
                    />
                  )}
                />
              </>
            )}

            {!isAddMultiple ? (
              <>
                <Controller
                  name="mobile"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Số điện thoại"
                      sx={defaultSx}
                      size={defaultSize}
                      id={field.name}
                      value={field.value || ''}
                      inputProps={{ maxLength: 100 }}
                      error={!!errors?.mobile}
                      helperText={errors.mobile ? errors.mobile?.message : ''}
                      inputRef={field.ref}
                    />
                  )}
                />

                {type_id === PromotionType.Deposit && (
                  <>
                    <Controller
                      name="amount"
                      control={control}
                      render={({ field }) => (
                        <MoneyTextBox
                          {...field}
                          error={!!errors?.amount}
                          errorMessage={errors.amount?.message}
                          size={defaultSize}
                          sx={defaultSx}
                          label="Số tiền"
                        />
                      )}
                    />

                    <Controller
                      name="bonus"
                      control={control}
                      render={({ field }) => (
                        <MoneyTextBox
                          {...field}
                          error={!!errors?.bonus}
                          errorMessage={errors.bonus?.message}
                          size={defaultSize}
                          sx={defaultSx}
                          label="Số tiền thưởng"
                        />
                      )}
                    />
                  </>
                )}

                {type_id === PromotionType.CreateCoupon && (
                  <>
                    <Stack direction="row" gap={1}>
                      <Controller
                        name="amount"
                        control={control}
                        render={({ field }) => (
                          <NumberInput
                            {...field}
                            label="Giá trị mã thưởng"
                            sx={defaultSx}
                            size={defaultSize}
                            error={!!errors?.amount}
                            helperText={errors.amount?.message}
                            suffix={coupon_is_percent ? '%' : 'đ'}
                          />
                        )}
                      />

                      <FormControlLabel
                        label="Sử dụng %"
                        sx={{
                          minWidth: 'fit-content',
                          alignSelf: 'flex-start'
                        }}
                        control={
                          <Controller
                            name="coupon_is_percent"
                            control={control}
                            render={({ field }) => {
                              console.log('field: ', field.value);
                              return (
                                <Checkbox
                                  {...field}
                                  checked={field.value === true ? true : false}
                                  onChange={e =>
                                    field.onChange(e.target.checked)
                                  }
                                />
                              );
                            }}
                          />
                        }
                      />
                    </Stack>

                    <Controller
                      name="coupon_expired_date"
                      control={control}
                      render={({ field }) => (
                        <DatePicker
                          {...field}
                          label="Hạn sử dụng"
                          inputFormat={defaultDateFormat}
                          onChange={newDate => field.onChange(newDate)}
                          minDate={!isEdit ? new Date() : ''}
                          renderInput={params => (
                            <TextField
                              {...params}
                              size={defaultSize}
                              sx={defaultSx}
                            />
                          )}
                        />
                      )}
                    />
                  </>
                )}

                <Textarea
                  label="Mô tả"
                  minRows={7}
                  variant="outlined"
                  width={'100%'}
                  sx={{ background: 'white' }}
                  value={watch('description')}
                  onChange={e => setValue('description', e.target.value)}
                />
              </>
            ) : (
              <>
                {type_id === PromotionType.Deposit ? (
                  <UploadExcel
                    label="File excel mẫu nạp khuyến mãi"
                    name="template"
                    files={templates}
                    width={defaultSx.width}
                    is_delete={false}
                  />
                ) : type_id === PromotionType.CreateCoupon ? (
                  <UploadExcel
                    label="File excel mẫu tạo mã thưởng"
                    name="template"
                    files={templates}
                    width={defaultSx.width}
                    is_delete={false}
                  />
                ) : (
                  ''
                )}

                <UploadExcel
                  label="Tải lên file excel"
                  name="excel"
                  onChange={onFileChange}
                  files={file}
                  width={defaultSx.width}
                />
              </>
            )}

            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
            >
              <CustomButton
                content="Quay lại"
                theme="buttonBackSm"
                onClick={() => router.push('/promotions')}
              />
              <CustomButton
                content={
                  isAdd
                    ? resources.promotion.addPageTitle
                    : isAddMultiple
                    ? resources.promotion.addMultiplePageTitle
                    : isEdit
                    ? resources.promotion.updatePageTitle
                    : ''
                }
                type="submit"
                theme={!isEdit ? 'buttonCreateSm' : 'buttonUpdateSm'}
              />
            </Stack>
          </Stack>
        </form>
      </Page>
    </>
  );
};

export default PromotionModify;
