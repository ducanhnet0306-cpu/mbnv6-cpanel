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
  cityAction,
  agentAction,
  userAction
} from 'redux/actions';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { DatePicker, LoadingButton } from '@mui/lab';
import { MSG_TYPES, defaultDateFormat, defaultDateMask } from 'utils';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { AGENT_TYPE_ID } from 'utils';
import CustomButton from 'components/common/custom-button';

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

  useEffect(() => {
    dispatch(paymentsStaffAction.setStep.run(0));
  }, []);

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
  } = useSelector(state => state.agent.getByPhone);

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
    } else {
      dispatch(paymentsStaffAction.setStep.run(0));
    }
  }, [user]);

  function handleClick() {
    const buildParams = {
      phone: phone
    };
    currentParams.current = { phone };
    dispatch(agentAction.getByPhone.request(buildParams));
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

const agent_types = [
  { id: 10, name: 'Cộng tác viên' },
  { id: 11, name: 'Cộng tác viên con' },
  { id: 20, name: 'Đại lý' },
  { id: 21, name: 'Đại lý cấp con' }
];

function TableBox() {
  const dispatch = useDispatch();
  const router = useRouter();

  const { step } = useSelector(x => x.paymentsStaff);

  const {
    user,
    loading: getUserLoading,
    message: getUserMessage
  } = useSelector(state => state.agent.getByPhone);

  const { message: addAgentMessage } = useSelector(
    state => state.agent.addAgent
  );

  const { detail } = useSelector(state => state.user.verificationDetail);

  const {
    getCommissionTypes: { commissionTypes }
  } = useSelector(state => state.agent);

  const formDefaultValues = {
    user_id: '',
    agent_address: '',
    agent_name: '',
    agent_type_id: 20,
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
    id: user == undefined ? 0 : user.id,
    customer_id: detail?.customer_id ?? 0,
    is_vat: false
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

  React.useEffect(() => {
    if (detail) {
      reset({ ...formDefaultValues, customer_id: detail.customer_id });
    }
  }, [detail]);

  const {
    loading,
    agent,
    message: getAgentMessage
  } = useSelector(state => state.agent.getAgent);

  const { cities } = useSelector(state => state.city);

  const getCities = () => {
    dispatch(cityAction.getCities.request());
  };

  const getVerificationById = () => {
    dispatch(
      userAction.getVerificationById.request({
        id: user.id
      })
    );
  };

  useEffect(() => {
    getCities();
    getVerificationById();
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

  function handleBack() {
    dispatch(agentAction.clearGetByPhone());
    dispatch(paymentsStaffAction.setStep.run(step - 1));
  }

  const [agentType, setAgentType] = useState(0);

  const handleChange = (event, field) => {
    const agent_type = +event.target.value;

    setAgentType(agent_type);

    if (agent_type === AGENT_TYPE_ID.DL || agent_type === AGENT_TYPE_ID.CTV) {
      setValue('parent_id', 0);
    }

    field.onChange(event);
  };

  return (
    <>
      <MainContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={defaultSpacing}>
            <br />

            <FormControl>
              <InputLabel id="agent_type_id">Loại đại lý</InputLabel>
              <Controller
                name="agent_type_id"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value || ''}
                    id={name}
                    inputRef={field.ref}
                    onBlur={field.onBlur}
                    labelId="agent_type_id"
                    label="Loại đại lý"
                    variant="outlined"
                    sx={defaultSx}
                    MenuProps={MenuProps}
                    disabled
                    onChange={e => handleChange(e, field)}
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

            {/* <Controller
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
                  disabled
                />
              )}
            /> */}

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
                />
              )}
            />

            {/* <Controller
              name="customer_id"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Mã khách "
                  InputLabelProps={{
                    shrink: true
                  }}
                  disabled
                  size={defaultSize}
                />
              )}
            /> */}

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
            <Controller
              name="is_vat"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Checkbox {...field} checked={field.value} />}
                  label="Xuất hóa đơn VAT"
                />
              )}
            />
          </Stack>

          <Stack spacing={defaultSpacing} direction="row" sx={{ marginTop: 3 }}>
            <CustomButton
              content="Quay lại"
              theme="buttonBackSm"
              onClick={handleBack}
            />
            <CustomButton content="Lưu" type="submit" />
          </Stack>
        </form>
      </MainContent>
    </>
  );
}
