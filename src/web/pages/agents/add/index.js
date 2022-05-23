import {
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Step,
  StepContent,
  StepLabel,
  Stepper,
  TextField
} from '@mui/material';
import { MainContent } from 'components/layout/common';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import {
  paymentsStaffAction,
  userAction,
  cityAction,
  agentAction
} from 'redux/actions';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { DatePicker, LoadingButton } from '@mui/lab';
import { MSG_TYPES, defaultDateFormat, defaultDateMask } from 'utils';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';

const defaultSize = 'small';
const defaultSpacing = 3;
const defaultSx = { width: 300 };

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 200
    }
  }
};

const AddAgent = () => {
  // state
  const dispatch = useDispatch();
  const { step } = useSelector(x => x.paymentsStaff);

  // effect
  useEffect(() => {
    return () => dispatch(paymentsStaffAction.resetState);
  }, []);

  return (
    <Stack sx={{ mt: 2 }}>
      {/* Title */}
      <Stack gap={2} direction="row">
        <h1>Thêm mới tài khoản đại lý</h1>
      </Stack>
      <br />

      {/* Wizard */}
      <Stepper activeStep={step} orientation="vertical" sx={{ mb: 2 }}>
        <Step>
          <StepLabel>Kiểm tra số diện thoại</StepLabel>
          <StepContent>
            <PhoneBox />
          </StepContent>
        </Step>
        <Step>
          <StepLabel>Thêm mới tài khoản đại lý</StepLabel>
          <StepContent>
            <TableBox />
          </StepContent>
        </Step>
      </Stepper>
    </Stack>
  );
};

export default AddAgent;

function PhoneBox() {
  const dispatch = useDispatch();
  const { step } = useSelector(x => x.paymentsStaff);

  const {
    user,
    loading: getUserLoading,
    message: getUserMessage
  } = useSelector(state => state.user.getByPhone);

  console.log('phone', user);

  const [phone, setPhone] = useState('');
  const handleBlur = useCallback(e => setPhone(e.target.value), []);
  const currentParams = useRef({});

  useEffect(() => {
    if (getUserMessage.content) {
      const { content, type } = getUserMessage;
      toast(content, { type });
    }
  }, [getUserMessage]);

  // useEffect(() => {
  //   return () => dispatch(userAction.clearGetByPhone());
  // }, []);

  useEffect(() => {
    if (user) {
      dispatch(paymentsStaffAction.setStep.run(step + 1));
    }
  }, [user]);

  function handleClick() {
    const buildParams = {
      phone: phone
    };
    currentParams.current = { phone };
    dispatch(userAction.getByPhone.request(buildParams));
  }

  return (
    <Stack sx={{ m: 2 }} flexDirection="row" gap={2}>
      <TextField
        label="Số điện thoại"
        variant="outlined"
        placeholder="Nhập vào số điện thoại"
        onBlur={handleBlur}
      />
      <Button onClick={handleClick} variant="contained">
        Kiểm tra
      </Button>
    </Stack>
  );
}

const agent_types = [
  { id: 10, name: 'Cộng tác viên' },
  { id: 11, name: 'Cộng tác viên con' },
  { id: 20, name: 'Đại lý' },
  { id: 21, name: 'Đại lý cấp con' }
];

function TableBox() {
  const dispatch = useDispatch();
  const router = useRouter();

  const {
    user,
    loading: getUserLoading,
    message: getUserMessage
  } = useSelector(state => state.user.getByPhone);

  console.log('TableBox', user);

  const { message: addAgentMessage } = useSelector(
    state => state.agent.addAgent
  );

  const {
    getCommissionTypes: { commissionTypes }
  } = useSelector(state => state.agent);

  const formDefaultValues = {
    user_id: '',
    agent_address: '',
    agent_name: '',
    agent_type_id: 0,
    contract_no: '',
    bank_account_name: '',
    bank_account_no: '',
    bank_name: '',
    city_id: 0,
    commission_type_id: 0,
    description: '',
    parent_id: 0,
    contract_date: new Date(),
    is_active: false,
    id: user.id
  };

  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    watch,
    reset,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues: formDefaultValues,
    mode: 'onBlur'
  });

  const {
    loading,
    agent,
    message: getAgentMessage
  } = useSelector(state => state.agent.getAgent);

  const { cities } = useSelector(state => state.city);

  const getCities = () => {
    dispatch(cityAction.getCities.request());
  };

  useEffect(() => {
    getCities();
    dispatch(agentAction.getCommissionTypes.request());
  }, []);

  useEffect(() => {
    return () => dispatch(agentAction.clearAllAddAgent());
  }, []);

  useEffect(() => {
    if (addAgentMessage.content) {
      const { type, content } = addAgentMessage;
      toast(content, { type });

      if (addAgentMessage.type === MSG_TYPES.SUCCESS) {
        router.back();
      }
    }
  }, [addAgentMessage]);

  const onSubmit = data => {
    dispatch(agentAction.addAgent.request(data));
  };

  return (
    <>
      <MainContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={defaultSpacing}>
            <br />
            <Controller
              spacing={defaultSpacing}
              name="parent_id"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  sx={defaultSx}
                  label="Đại lý cấp cha"
                  size={defaultSize}
                />
              )}
            />

            <FormControl>
              <InputLabel id="agent_type_id">Loại đại lý</InputLabel>
              <Controller
                name="agent_type_id"
                control={control}
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
                  <Select
                    value={value || ''}
                    id={name}
                    inputRef={ref}
                    onBlur={onBlur}
                    onChange={onChange}
                    labelId="agent_type_id"
                    label="Loại đại lý"
                    variant="outlined"
                    sx={defaultSx}
                    MenuProps={MenuProps}
                  >
                    {agent_types.map(option => (
                      <MenuItem key={option.id} value={option.id}>
                        {option.name}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>

            <Controller
              name="contract_no"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Số hợp đồng"
                  size={defaultSize}
                />
              )}
            />

            <Controller
              name="contract_date"
              control={control}
              render={({ field }) => (
                <DatePicker
                  {...field}
                  label="Ngày ký hợp đồng"
                  inputFormat={defaultDateFormat}
                  mask={defaultDateMask}
                  renderInput={params => (
                    <TextField {...params} size={defaultSize} sx={defaultSx} />
                  )}
                />
              )}
            />

            <Controller
              name="agent_name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Tên đại lý"
                  size={defaultSize}
                  error={!!errors.agent_name}
                  helperText={errors.agent_name?.message}
                />
              )}
            />

            <Controller
              name="agent_address"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Địa chỉ"
                  size={defaultSize}
                />
              )}
            />

            <FormControl>
              <InputLabel id="cities">Tỉnh/Thành</InputLabel>
              <Controller
                name="city_id"
                control={control}
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
                  <Select
                    value={value || ''}
                    id={name}
                    inputRef={ref}
                    onBlur={onBlur}
                    onChange={onChange}
                    labelId="cities"
                    label="Tỉnh/Thành"
                    variant="outlined"
                    sx={defaultSx}
                    MenuProps={MenuProps}
                    error={!!errors.city_id}
                    helperText={errors.city_id?.message}
                  >
                    {cities.map(option => (
                      <MenuItem key={option.id} value={option.id}>
                        {option.name}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>

            <Controller
              name="bank_account_no"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Số tài khoản ngân hàng"
                  inputProps={{ maxLength: 50 }}
                  sx={defaultSx}
                />
              )}
            />

            <Controller
              name="bank_account_name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Tên chủ tài khoản ngân hàng"
                  inputProps={{ maxLength: 80 }}
                  sx={defaultSx}
                />
              )}
            />

            <Controller
              name="bank_name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Tên ngân hàng"
                  type="text"
                  placeholder="Nhập tên ngân hàng"
                  sx={defaultSx}
                />
              )}
            />

            <Controller
              name="is_active"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      id={name}
                      checked={value}
                      onChange={onChange}
                      onBlur={onBlur}
                      inputRef={ref}
                      sx={{ width: 50 }}
                    />
                  }
                  label="Kích hoạt"
                />
              )}
            />

            <FormControl>
              <InputLabel id="commission_type_id">
                Hình thức nhận hoa hồng
              </InputLabel>
              <Controller
                name="commission_type_id"
                control={control}
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
                  <Select
                    value={value || ''}
                    id={name}
                    inputRef={ref}
                    onBlur={onBlur}
                    onChange={onChange}
                    labelId="commission_type_id"
                    label="Hình thức nhận hoa hồng"
                    variant="outlined"
                    sx={defaultSx}
                    MenuProps={MenuProps}
                  >
                    {commissionTypes.map(option => (
                      <MenuItem key={option.id} value={option.id}>
                        {option.name}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>
          </Stack>

          <Stack spacing={defaultSpacing} direction="row" sx={{ marginTop: 3 }}>
            <LoadingButton type="submit" variant="outlined" loading={loading}>
              Lưu
            </LoadingButton>

            <Button variant="outlined" onClick={() => router.back()}>
              Quay lại danh sách
            </Button>
          </Stack>
        </form>
      </MainContent>
    </>
  );
}
