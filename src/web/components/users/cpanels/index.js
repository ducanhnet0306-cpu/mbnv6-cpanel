import { yupResolver } from '@hookform/resolvers/yup';
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';
import { StepContent } from '@mui/material';
import { Step } from '@mui/material';
import { Stepper } from '@mui/material';
import { Checkbox, FormControlLabel, Stack, TextField } from '@mui/material';
import { BackdropLoading, PhoneInput } from 'components/common';
import CustomButton from 'components/common/custom-button';
import CustomStepLabel from 'components/common/custom-steplabel';
import { BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { parse } from 'query-string';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { userCpanelAction } from 'redux/actions';
import { resources } from 'resources';
import { phonePattern } from 'utils';
import * as yup from 'yup';

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: 300, background: 'white' };
const defaultMaxSx = { width: '100%', maxWidth: 300, background: 'white' };

// Schema
const shapeCommon = {
  code: yup.string(),
  full_name: yup.string(),
  nick_name: yup.string(),
  mobile: yup.string(),
  zalo: yup.string(),
  skype: yup.string(),
  adbooking: yup.string(),
  agency: yup.string()
};

const schemaAdd = yup
  .object()
  .shape({
    ...shapeCommon,
    user_name: yup.string().required('Thiếu thông tin tên đăng nhập')
  })
  .required();

const schemaEdit = yup
  .object()
  .shape({
    ...shapeCommon
  })
  .required();

// Define form value
const defaultValues = {
  user_id: 0,
  phone: '',
  user_name: '',
  code: '',
  full_name: '',
  nick_name: '',
  mobile: '',
  zalo: '',
  skype: '',
  adbooking: '',
  agency: '',
  is_sales: false,
  enabled: true,
  is_sales_lead: false,
  is_sales_account: false,
  department_id: 209,
  phone_ext: ''
};

const departments = [
  {
    id: 201,
    name: 'Kinh doanh'
  },
  {
    id: 202,
    name: 'Marketing'
  },
  {
    id: 203,
    name: 'Sản phẩm'
  },
  {
    id: 204,
    name: 'Kỹ thuật'
  },
  {
    id: 205,
    name: 'Kế toán'
  },
  {
    id: 209,
    name: 'Khác'
  }
];

// Main
export function UsersCpanel() {
  // state
  const router = useRouter();

  const dispatch = useDispatch();
  const isMobile = useIsMobile();

  const [user_id] = useState(() => {
    const { user_id } = parse(location.hash, { parseNumbers: true });
    return user_id;
  });

  const [isLeadDisable, setIsLeadDisable] = useState(false);
  const [isAccountDisable, setIsAccountDisable] = useState(false);

  const { addCpanel, getCpanel, putCpanel, checkPhone, step } = useSelector(
    x => x.userCpanel
  );

  const { result: cpanel } = getCpanel;

  let isEdit = user_id >= 0;

  const [isPhoneExtDisable, setIsPhoneExtDisable] = useState(false);

  const {
    getValues,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(isEdit ? schemaEdit : schemaAdd),
    mode: 'onBlur',
    defaultValues
  });

  // effect

  useEffect(() => {
    if (user_id) dispatch(userCpanelAction.getCpanel.request({ user_id }));
    return () => dispatch(userCpanelAction.resetState);
  }, []);

  // Handle initial data successfully
  useEffect(() => {
    if (cpanel) {
      reset({ ...cpanel, id: cpanel.user_id });
    }
  }, [cpanel]);

  // Handle initial data successfully
  useEffect(() => {
    if (checkPhone.result) {
      reset({ ...defaultValues, ...checkPhone.result });
    }
  }, [checkPhone.result]);

  // Handle error of getCpanel action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = getCpanel;
    if (!loading && type) {
      toast.error(message);
    }
  }, [getCpanel.loading]);

  // Handle error of addCpanel action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = addCpanel;
    if (!loading && type) {
      toast.error(message);
    }
  }, [addCpanel.loading]);

  // Handle error of putCpanel action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = putCpanel;
    if (!loading && type) {
      toast.error(message);
    }
  }, [putCpanel.loading]);

  // Handle success of addCpanel action
  useEffect(() => {
    const { result } = addCpanel;
    if (result) {
      const { message, id } = result;
      toast.success(message);
      router.back();
    }
  }, [addCpanel.result]);

  // Handle success of putCpanel action
  useEffect(() => {
    const { result } = putCpanel;
    if (result) {
      const { message } = result;
      toast.success(message);
      dispatch(userCpanelAction.getCpanel.request({ user_id }));
    }
  }, [putCpanel.result]);

  // check disable Lead
  // useEffect(() => {
  //   if (watch('is_sales_lead') === true) {
  //     setIsAccountDisable(true);
  //   } else {
  //     setIsAccountDisable(false);
  //   }
  // }, [watch('is_sales_lead')]);

  // check disable Account
  // useEffect(() => {
  //   if (watch('is_sales_account') === true) {
  //     setIsLeadDisable(true);
  //   } else {
  //     setIsLeadDisable(false);
  //   }
  // }, [watch('is_sales_account')]);

  // check disable phone ext
  useEffect(() => {
    if (cpanel) {
      if (cpanel.phone_ext != null) {
        setIsPhoneExtDisable(true);
      } else {
        setIsPhoneExtDisable(false);
      }
    }
  }, [cpanel]);

  // function

  const onSubmit = (data, e) => {
    e.preventDefault();

    const buildParams = { ...data, is_update_phone_ext: !isPhoneExtDisable };
    buildParams.user_id = +data.id; // transform to call api
    if (isEdit) dispatch(userCpanelAction.putCpanel.request(buildParams));
    else dispatch(userCpanelAction.addCpanel.request(buildParams));
  };

  function handleBack() {
    dispatch(userCpanelAction.resetState);
  }

  // Nothing when cpanel is not exists
  if (isEdit && !cpanel) {
    return '';
  }

  const AddUpdateCpanel = (
    <>
      {/* Editable */}
      <form id="form" onSubmit={handleSubmit(onSubmit)}>
        <BackdropLoading loading={putCpanel.loading} />
        <Stack spacing={defaultSpacing}>
          <Stack
            gap={2}
            direction={!isMobile ? 'row' : 'column'}
            flexWrap="wrap"
          >
            <Controller
              name="phone"
              control={control}
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <TextField
                  label="Số điện thoại đăng nhập"
                  onChange={onChange}
                  onBlur={onBlur}
                  value={value}
                  inputRef={ref}
                  size={defaultSize}
                  sx={!isMobile ? defaultSx : defaultMaxSx}
                  disabled
                />
              )}
            />

            <Controller
              name="user_name"
              control={control}
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <TextField
                  label="Tên đăng nhập"
                  onChange={onChange}
                  onBlur={onBlur}
                  value={value}
                  inputRef={ref}
                  error={!!errors.user_name}
                  helperText={errors.user_name?.message}
                  size={defaultSize}
                  sx={!isMobile ? defaultSx : defaultMaxSx}
                  disabled={isEdit}
                />
              )}
            />

            <Controller
              name="code"
              control={control}
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <TextField
                  label="Mã nhân viên"
                  onChange={onChange}
                  onBlur={onBlur}
                  value={value}
                  inputRef={ref}
                  size={defaultSize}
                  sx={!isMobile ? defaultSx : defaultMaxSx}
                />
              )}
            />

            <Controller
              name="phone_ext"
              control={control}
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <PhoneInput
                  label="Số tổng đài"
                  onChange={onChange}
                  onBlur={onBlur}
                  value={value}
                  inputRef={ref}
                  size={defaultSize}
                  sx={!isMobile ? defaultSx : defaultMaxSx}
                  disabled={isPhoneExtDisable}
                />
              )}
            />
          </Stack>

          <Stack
            gap={2}
            direction={!isMobile ? 'row' : 'column'}
            flexWrap="wrap"
          >
            <Controller
              name="nick_name"
              control={control}
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <TextField
                  label="Biệt danh (nick name)"
                  onChange={onChange}
                  onBlur={onBlur}
                  value={value}
                  inputRef={ref}
                  sx={!isMobile ? defaultSx : defaultMaxSx}
                  size={defaultSize}
                />
              )}
            />

            <Controller
              name="mobile"
              control={control}
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <TextField
                  label="Số điện thoại liên hệ"
                  onChange={onChange}
                  onBlur={onBlur}
                  value={value}
                  inputRef={ref}
                  sx={!isMobile ? defaultSx : defaultMaxSx}
                  size={defaultSize}
                />
              )}
            />

            <Controller
              name="full_name"
              control={control}
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <TextField
                  label="Họ và tên"
                  onChange={onChange}
                  onBlur={onBlur}
                  value={value}
                  inputRef={ref}
                  size={defaultSize}
                  sx={!isMobile ? defaultSx : defaultMaxSx}
                />
              )}
            />

            <FormControl>
              <InputLabel id="department_id_label">Bộ phận</InputLabel>
              <Controller
                name="department_id"
                control={control}
                render={({ field: { onChange, onBlur, value, ref } }) => (
                  <Select
                    onChange={onChange}
                    onBlur={onBlur}
                    value={value}
                    inputRef={ref}
                    labelId="department_id_label"
                    label="Bộ phận"
                    sx={!isMobile ? defaultSx : defaultMaxSx}
                    size={defaultSize}
                  >
                    {departments.map(department => (
                      <MenuItem key={department.id} value={department.id}>
                        {department.name}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>
          </Stack>
          <Stack
            gap={2}
            direction={!isMobile ? 'row' : 'column'}
            flexWrap="wrap"
          >
            <Controller
              name="zalo"
              control={control}
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <TextField
                  label="Tài khoản zalo"
                  onChange={onChange}
                  onBlur={onBlur}
                  value={value}
                  inputRef={ref}
                  sx={!isMobile ? defaultSx : defaultMaxSx}
                  size={defaultSize}
                />
              )}
            />

            <Controller
              name="skype"
              control={control}
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <TextField
                  label="Tài khoản skype"
                  onChange={onChange}
                  onBlur={onBlur}
                  value={value}
                  inputRef={ref}
                  sx={!isMobile ? defaultSx : defaultMaxSx}
                  size={defaultSize}
                />
              )}
            />

            <Controller
              name="adbooking"
              control={control}
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <TextField
                  label="Tài khoản adbooking"
                  onChange={onChange}
                  onBlur={onBlur}
                  value={value}
                  inputRef={ref}
                  sx={!isMobile ? defaultSx : defaultMaxSx}
                  size={defaultSize}
                />
              )}
            />

            <Controller
              name="agency"
              control={control}
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <TextField
                  label="Tài khoản agency"
                  onChange={onChange}
                  onBlur={onBlur}
                  value={value}
                  inputRef={ref}
                  sx={!isMobile ? defaultSx : defaultMaxSx}
                  size={defaultSize}
                />
              )}
            />
          </Stack>
          <Stack gap={2} direction={!isMobile ? 'row' : 'column'}>
            <Controller
              name="is_sales"
              control={control}
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      onChange={onChange}
                      checked={value}
                      inputRef={ref}
                    />
                  }
                  label="NVKD"
                />
              )}
            />

            <Controller
              name="is_sales_lead"
              control={control}
              render={({ field: { onChange, onBlur, value, ref } }) => {
                return (
                  <FormControlLabel
                    control={
                      <Checkbox
                        onChange={onChange}
                        checked={value}
                        inputRef={ref}
                        disabled={isLeadDisable}
                      />
                    }
                    label="Lead"
                  />
                );
              }}
            />

            <Controller
              name="is_sales_account"
              control={control}
              render={({ field: { onChange, onBlur, value, ref } }) => {
                return (
                  <FormControlLabel
                    control={
                      <Checkbox
                        onChange={onChange}
                        checked={value}
                        inputRef={ref}
                        disabled={isAccountDisable}
                      />
                    }
                    label="Account"
                  />
                );
              }}
            />

            <Controller
              name="enabled"
              control={control}
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      onChange={onChange}
                      checked={value}
                      inputRef={ref}
                    />
                  }
                  label="Kích hoạt"
                />
              )}
            />
          </Stack>
          <Stack
            direction="row"
            justifyContent={!isMobile ? 'rigth' : 'center'}
          >
            <CustomButton
              content={isEdit ? 'Cập nhật' : 'Thêm mới'}
              theme={isEdit ? 'buttonUpdateSm' : 'buttonCreateSm'}
              type="submit"
              disabled={isSubmitting || (isEdit ? !isDirty : false)}
            />
          </Stack>
        </Stack>
      </form>
    </>
  );

  return (
    <>
      <Head>
        {isEdit ? (
          <title>Chỉnh sửa tài khoản nhân viên</title>
        ) : (
          <title>Thêm mới tài khoản nhân viên</title>
        )}
      </Head>
      {/* Title */}
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[
              { label: 'Nhân viên' },
              { label: isEdit ? 'Chỉnh sửa' : 'Thêm mới' }
            ]}
          />
        }
      >
        <Stack gap={2}>
          <CustomButton
            content="Quay lại"
            theme="buttonBackSm"
            onClick={() => router.back()}
          />
          {isEdit ? (
            AddUpdateCpanel
          ) : (
            <>
              <Stepper activeStep={step} orientation="vertical">
                <Step>
                  <CustomStepLabel content="Kiểm tra số điện thoại" />
                  <StepContent>
                    <PhoneBox />
                  </StepContent>
                </Step>
                <Step>
                  <CustomStepLabel content="Thêm mới tài khoản nhân viên" />
                  <StepContent>
                    <Stack direction="row" mb={2}>
                      <CustomButton
                        theme="buttonBackSm"
                        content="Trở lại"
                        onClick={handleBack}
                      />
                    </Stack>
                    {AddUpdateCpanel}
                  </StepContent>
                </Step>
              </Stepper>
            </>
          )}
        </Stack>
      </Page>
    </>
  );
}

function PhoneBox() {
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

  const { checkPhone, step } = useSelector(x => x.userCpanel);

  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');

  // Handle error of checkPhone action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = checkPhone;
    if (!loading && type) {
      toast.error(message);
    }
  }, [checkPhone.loading]);

  // Handle success of checkPhone action
  useEffect(() => {
    const { result } = checkPhone;
    if (result) {
      dispatch(userCpanelAction.setStep.run(step + 1));
    }
  }, [checkPhone.result]);

  const onCheckPhone = phone => {
    if (phonePattern.test(phone)) {
      setPhoneError('');
      dispatch(userCpanelAction.checkPhone.request({ phone }));
    } else {
      setPhoneError(resources.common.phoneIsInvalidLength);
    }
  };

  return (
    <Stack direction={!isMobile ? 'row' : 'column'} spacing={defaultSpacing}>
      <PhoneInput
        label="Số điện thoại"
        placeholder="Nhập vào số điện thoại"
        sx={!isMobile ? defaultSx : defaultMaxSx}
        size={defaultSize}
        error={!!phoneError}
        helperText={phoneError}
        value={phone}
        onChange={e => setPhone(e.target.value)}
        onEnter={() => onCheckPhone(phone)}
      />
      <CustomButton
        content="Kiểm tra"
        loading={checkPhone.loading}
        onClick={() => onCheckPhone(phone)}
      />
    </Stack>
  );
}
