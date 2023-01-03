import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { resources } from 'resources';
import {
  defaultDateFormat,
  formatDateTime,
  MSG_TYPES,
  TemplateFileType,
  websites
} from 'utils';
import Head from 'next/head';
import {
  BackdropLoading,
  ComboBox,
  CustomButton,
  SelectFilter,
  UploadExcel
} from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import { Controller, useForm } from 'react-hook-form';
import {
  Checkbox,
  FormControlLabel,
  Stack,
  TextareaAutosize,
  TextField
} from '@mui/material';
import { couponAction, promotionsAction, templateAction } from 'redux/actions';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast } from 'react-toastify';
import { parse } from 'query-string';
import { DatePicker } from '@mui/lab';

const defaultSx = { width: '100%', background: 'white' };
const defaultSize = 'small';

const promotionTypes = [
  { value: 1, label: 'Nạp khuyến mãi' },
  { value: 2, label: 'Tạo mã thưởng' }
];
const siteOptions = [...websites];

const schema = yup.object().shape({
  site_id: yup.string().required('Bạn chưa chọn Website'),
  reward_id: yup.string().required('Bạn chưa chọn chương trình thưởng'),
  type_id: yup.string().required('Bạn chưa chọn loại'),
  mobile: yup
    .string()
    .required('Bạn chưa nhập Số điện thoại')
    .matches(
      /^0\d{9}$|^0\d{10}$/,
      'Số điện thoại phải từ 10 đến 11 số và bắt đầu bằng số 0'
    ),
  bonus: yup.number().typeError('Bạn chưa nhập số tiền thưởng'),
  amount: yup.number().typeError('Bạn chưa nhập số tiền')
});

const schemaAddMultiple = yup.object().shape({
  site_id: yup.string().required('Bạn chưa chọn Website'),
  reward_id: yup.string().required('Bạn chưa chọn chương trình thưởng'),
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
  coupon_is_percent: false
};

const PromotionModify = ({ isAdd, isAddMultiple, isEdit }) => {
  const router = useRouter();
  const dispatch = useDispatch();

  const { promotion, loading, message } = useSelector(x => x.promotion);
  const { getRewards } = useSelector(x => x.coupon);
  const {
    getTemplate: { template, message: getTemplateMessage }
  } = useSelector(s => s.template);

  const { rewards } = getRewards;

  const [file, setFile] = useState([]);
  const [templates, setTemplates] = useState([]);

  const {
    handleSubmit,
    control,
    setValue,
    getValues,
    reset,
    watch,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues: defaultValues,
    resolver: !isAddMultiple
      ? yupResolver(schema)
      : yupResolver(schemaAddMultiple),
    mode: 'onBlur'
  });

  /** ---------------Effect--------------- */
  useEffect(() => {
    dispatch(couponAction.getRewards.request());

    return () => dispatch(couponAction.resetState);
  }, []);

  // Get sample template
  useEffect(() => {
    dispatch(templateAction.getTemplate.request({ id: 100 }));
  }, []);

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
                <SelectFilter
                  label="Website"
                  value={watch('site_id')}
                  onChange={v => setValue('site_id', v)}
                  dataSource={siteOptions}
                  sx={defaultSx}
                  size={defaultSize}
                  error={!!errors.site_id}
                  errorMessage={errors.site_id?.message}
                />

                <ComboBox
                  labelAttribute="name"
                  valueAttribute="id"
                  options={rewards}
                  label="Chương trình thưởng"
                  isOptionEqualToValue={(option, value) =>
                    option.id === value.id
                  }
                  onChange={v => setValue('reward_id', v)}
                  value={watch('reward_id')}
                  sx={defaultSx}
                  size={defaultSize}
                  error={!!errors?.reward_id}
                  helperText={errors.reward_id ? errors.reward_id?.message : ''}
                />

                <SelectFilter
                  label="Loại"
                  value={watch('type_id')}
                  onChange={v => setValue('type_id', v)}
                  dataSource={promotionTypes}
                  sx={defaultSx}
                  size={defaultSize}
                  error={!!errors.type_id}
                  errorMessage={errors.type_id?.message}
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

                <Controller
                  name="amount"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      type="number"
                      label="Số tiền"
                      sx={defaultSx}
                      size={defaultSize}
                      id={field.name}
                      value={field.value || ''}
                      inputProps={{ maxLength: 100 }}
                      error={!!errors?.amount}
                      helperText={errors?.amount ? errors?.amount?.message : ''}
                      inputRef={field.ref}
                    />
                  )}
                />

                <Controller
                  name="bonus"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      type="number"
                      label="Số tiền thưởng"
                      sx={defaultSx}
                      size={defaultSize}
                      id={field.name}
                      value={field.value || ''}
                      inputProps={{ maxLength: 100 }}
                      error={!!errors?.bonus}
                      helperText={errors?.bonus ? errors?.bonus?.message : ''}
                      inputRef={field.ref}
                    />
                  )}
                />

                <Controller
                  name="coupon_expired_date"
                  control={control}
                  render={({ field }) => (
                    <DatePicker
                      {...field}
                      label="Ngày hết hạn"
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

                <Controller
                  name="description"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Mô tả"
                      sx={defaultSx}
                      size={defaultSize}
                      id={field.name}
                      value={field.value || ''}
                      InputProps={{
                        inputComponent: TextareaAutosize,
                        inputProps: {
                          minRows: 7,
                          style: {
                            resize: 'auto'
                          }
                        }
                      }}
                      multiline
                      maxRows={5}
                      inputRef={field.ref}
                    />
                  )}
                />

                <FormControlLabel
                  control={
                    <Controller
                      name="coupon_is_percent"
                      control={control}
                      render={({ field }) => (
                        <Checkbox
                          {...field}
                          checked={field.value}
                          onChange={e => field.onChange(e.target.checked)}
                        />
                      )}
                    />
                  }
                  label="Phần trăm"
                />
              </>
            ) : (
              <>
                <UploadExcel
                  label="File excel mẫu"
                  name="template"
                  files={templates}
                  width={defaultSx.width}
                  is_delete={false}
                />

                <UploadExcel
                  label="Tải lên file excel"
                  name="excel"
                  onChange={onFileChange}
                  files={file}
                  width={defaultSx.width}
                />
              </>
            )}

            {!isEdit && !isAddMultiple && (
              <FormControlLabel
                control={
                  <Controller
                    name="is_used"
                    control={control}
                    render={({ field }) => (
                      <Checkbox
                        {...field}
                        checked={field.value}
                        onChange={e => field.onChange(e.target.checked)}
                      />
                    )}
                  />
                }
                label="Sử dụng"
              />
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
