import { yupResolver } from '@hookform/resolvers/yup';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import {
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  StepLabel
} from '@mui/material';
import { StepContent } from '@mui/material';
import { Step } from '@mui/material';
import { Stepper } from '@mui/material';
import {
  Button,
  Checkbox,
  FormControlLabel,
  Stack,
  TextField
} from '@mui/material';
import { Loading } from 'components/common';
import CustomButton from 'components/common/custom-button';
import { BreadCrumb } from 'components/layout/common';
import { useRouter } from 'next/router';
import { parse } from 'query-string';
import { useCallback, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { userCpanelAction } from 'redux/actions';
import * as yup from 'yup';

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
  is_sales: true,
  enabled: true,
  department_id: 209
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

  const [user_id] = useState(() => {
    const { user_id } = parse(location.hash, { parseNumbers: true });
    return user_id;
  });

  const { addCpanel, getCpanel, putCpanel, checkPhone, step } = useSelector(
    x => x.userCpanel
  );

  const { result: cpanel } = getCpanel;

  let isEdit = user_id >= 0;

  const {
    getValues,
    control,
    handleSubmit,
    reset,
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

  // function

  const onSubmit = (data, e) => {
    e.preventDefault();

    const buildParams = { ...data };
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
        <Loading loading={putCpanel.loading} />
        <Stack sx={{ mb: 2 }} gap={2} direction="row" flexWrap="wrap">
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
                  style={{ width: 198 }}
                  onChange={onChange}
                  onBlur={onBlur}
                  value={value}
                  inputRef={ref}
                  labelId="department_id_label"
                  label="Bộ phận"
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

        <Stack sx={{ mb: 2 }} gap={2} direction="row" flexWrap="wrap">
          <Controller
            name="nick_name"
            control={control}
            render={({ field: { onChange, onBlur, value, ref } }) => (
              <TextField
                label="Tên biệt danh"
                onChange={onChange}
                onBlur={onBlur}
                value={value}
                inputRef={ref}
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
              />
            )}
          />
        </Stack>
        <Stack sx={{ mb: 2 }} gap={2} direction="row" flexWrap="wrap">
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
              />
            )}
          />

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
                label="Là tài khoản nhân viên kinh doanh"
              />
            )}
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
        <CustomButton
          theme="buttonCreateSm"
          type="submit"
          disabled={isSubmitting || (isEdit ? !isDirty : false)}
          content={isEdit ? 'Áp dụng' : 'Thêm mới'}
        />
      </form>
    </>
  );

  return (
    <Stack sx={{ mt: 2, overflow: 'hidden' }}>
      {/* Title */}
      <Stack gap={2}>
        <BreadCrumb
          options={[
            { label: 'Nhân viên' },
            { label: isEdit ? 'Chỉnh sửa' : 'Thêm mới' }
          ]}
        />
        <CustomButton
          content="Quay lại"
          theme="buttonBackSm"
          onClick={() => router.back()}
        />
      </Stack>
      <br />
      {isEdit ? (
        AddUpdateCpanel
      ) : (
        <>
          <Stepper activeStep={step} orientation="vertical" sx={{ mb: 2 }}>
            <Step>
              <StepLabel>Kiểm tra số điện thoại</StepLabel>
              <StepContent>
                <PhoneBox />
              </StepContent>
            </Step>
            <Step>
              <StepLabel>Thêm mới tài khoản nhân viên</StepLabel>
              <StepContent>
                <Stack direction="row" justifyContent="space-between" mb={2}>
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
  );
}

function PhoneBox() {
  const dispatch = useDispatch();
  const { checkPhone, step } = useSelector(x => x.userCpanel);

  const [phone, setPhone] = useState('');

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

  const handleBlur = useCallback(e => setPhone(e.target.value), []);
  function handleClick() {
    dispatch(userCpanelAction.checkPhone.request({ phone }));
  }

  return (
    <Stack sx={{ m: 2 }} flexDirection="row" gap={2}>
      <TextField
        label="Số điện thoại"
        variant="outlined"
        placeholder="Nhập vào số điện thoại"
        onBlur={handleBlur}
      />
      <CustomButton content="Kiểm tra" onClick={handleClick} />
    </Stack>
  );
}
