import {
  Checkbox,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Step,
  StepContent,
  Stepper,
  TextField
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { useIsMobile } from 'hooks';
import {
  paymentsStaffAction,
  cityAction,
  agentAction,
  userAction
} from 'redux/actions';
import { DatePicker } from '@mui/lab';
import {
  MSG_TYPES,
  defaultDateFormat,
  defaultDateMask,
  phonePattern,
  AGENT_TYPE_ID
} from 'utils';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { BreadCrumb, Page } from 'components/layout/common';
import { PhoneInput, CustomButton } from 'components/common';
import CustomStepLabel from 'components/common/custom-steplabel';
import { parse } from 'query-string';
import { resources } from 'resources';

const BC_data = [
  { uri: '/agents', label: 'Tài khoản đại lý' },
  { label: 'Thêm mới' }
];
const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: 300, background: 'white' };
const defaultMaxSx = { width: '100%', maxWidth: 300, background: 'white' };
const buttonSx = { width: 'fit-content' };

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

  function handleReset() {
    dispatch(agentAction.clearGetByPhone());
    dispatch(paymentsStaffAction.setStep.run(0));
  }

  return (
    <>
      <Head>
        <title>Thêm mới tài khoản đại lý</title>
      </Head>

      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <Stack gap={2}>
          <CustomButton
            content="Nhập lại thông tin"
            sx={buttonSx}
            onClick={handleReset}
          />
          <Stepper activeStep={step} orientation="vertical">
            <Step>
              <CustomStepLabel content="Kiểm tra số diện thoại" />
              <StepContent>
                <PhoneBox />
              </StepContent>
            </Step>
            <Step>
              <CustomStepLabel content="Thêm mới tài khoản đại lý" />
              <StepContent>
                <TableBox />
              </StepContent>
            </Step>
          </Stepper>
        </Stack>
      </Page>
    </>
  );
};

export default AddAgent;

function PhoneBox() {
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

  const { step } = useSelector(state => state.paymentsStaff);

  const {
    user,
    loading: getUserLoading,
    message: getUserMessage,
    isErrorCheckPhone
  } = useSelector(state => state.agent.getByPhone);

  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [phoneInHash, setPhoneInHash] = useState('');

  useEffect(() => {
    if (getUserMessage.content) {
      const { content, type } = getUserMessage;
      if (type === 'error' && isErrorCheckPhone == true) {
        setPhoneError(content);
      } else {
        toast(content, { type });
      }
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

  // Đọc sđt từ hash.
  useEffect(() => {
    const { phone } = parse(location.hash);
    if (phone) {
      setPhone(phone);
      setPhoneInHash(phone);
      onCheckPhone(phone);
    }
  }, [location.hash]);

  const onCheckPhone = phone => {
    if (phonePattern.test(phone)) {
      setPhoneError('');
      dispatch(agentAction.getByPhone.request({ phone }));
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
        loading={getUserLoading}
        onClick={() => onCheckPhone(phone)}
      />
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
  const isMobile = useIsMobile();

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

  // const {
  //   getCommissionTypes: { commissionTypes }
  // } = useSelector(state => state.agent);

  const formDefaultValues = {
    user_id: '',
    agent_address: '',
    agent_name: '',
    agent_type_id: 20,
    // contract_no: '',
    // bank_account_name: '',
    // bank_account_no: '',
    // bank_name: '',
    code: '',
    id_card: '',
    city_id: 0,
    // commission_type_id: 0,
    description: '',
    parent_id: 0,
    // contract_date: new Date(),
    // is_active: false,
    id: user == undefined ? 0 : user.id,
    customer_id: detail?.customer_id ?? 0
    // is_vat: false
  };

  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues: formDefaultValues,
    mode: 'onBlur'
  });

  useEffect(() => {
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

  const [agentType, setAgentType] = useState(0);

  const handleChange = (event, field) => {
    const agent_type = +event.target.value;

    setAgentType(agent_type);

    if (agent_type === AGENT_TYPE_ID.DL || agent_type === AGENT_TYPE_ID.CTV) {
      setValue('parent_id', 0);
    }

    field.onChange(event);
  };

  useEffect(() => {
    log;
  }, []);

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack direction="column" spacing={defaultSpacing}>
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
                  sx={!isMobile ? defaultSx : defaultMaxSx}
                  size={defaultSize}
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
                  sx={!isMobile ? defaultSx : defaultMaxSx}
                  size={defaultSize}
                  label="Đại lý cấp cha"
                  disabled
                />
              )}
            /> */}

          {/* <Controller
            name="contract_no"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Số hợp đồng"
                sx={!isMobile ? defaultSx : defaultMaxSx}
                size={defaultSize}
              />
            )}
          /> */}

          {/* <Controller
            name="contract_date"
            control={control}
            render={({ field }) => (
              <DatePicker
                {...field}
                label="Ngày ký hợp đồng"
                inputFormat={defaultDateFormat}
                mask={defaultDateMask}
                renderInput={params => (
                  <TextField
                    {...params}
                    sx={!isMobile ? defaultSx : defaultMaxSx}
                    size={defaultSize}
                  />
                )}
              />
            )}
          /> */}

          <Controller
            name="agent_name"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Tên đại lý"
                sx={!isMobile ? defaultSx : defaultMaxSx}
                size={defaultSize}
              />
            )}
          />

          <Controller
            name="id_card"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="CMND/CCCD"
                sx={!isMobile ? defaultSx : defaultMaxSx}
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
                  label="Mã khách "
                  InputLabelProps={{
                    shrink: true
                  }}
                  disabled
                  sx={!isMobile ? defaultSx : defaultMaxSx}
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
                label="Địa chỉ"
                sx={!isMobile ? defaultSx : defaultMaxSx}
                size={defaultSize}
              />
            )}
          />

          <FormControl size={defaultSize}>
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
                  sx={!isMobile ? defaultSx : defaultMaxSx}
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

          {/* <Controller
            name="bank_account_no"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Số tài khoản ngân hàng"
                inputProps={{ maxLength: 50 }}
                sx={!isMobile ? defaultSx : defaultMaxSx}
                size={defaultSize}
              />
            )}
          /> */}

          {/* <Controller
            name="bank_account_name"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Tên chủ tài khoản ngân hàng"
                inputProps={{ maxLength: 80 }}
                sx={!isMobile ? defaultSx : defaultMaxSx}
                size={defaultSize}
              />
            )}
          /> */}

          {/* <Controller
            name="bank_name"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Tên ngân hàng"
                type="text"
                placeholder="Nhập tên ngân hàng"
                sx={!isMobile ? defaultSx : defaultMaxSx}
                size={defaultSize}
              />
            )}
          /> */}

          {/* <FormControl size={defaultSize}>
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
                  sx={!isMobile ? defaultSx : defaultMaxSx}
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
          </FormControl> */}

          {/* <Controller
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
                    disabled={true}
                  />
                }
                label="Kích hoạt"
              />
            )}
          /> */}
          {/* <Controller
            name="is_vat"
            control={control}
            render={({ field }) => (
              <FormControlLabel
                control={<Checkbox {...field} checked={field.value} />}
                label="Xuất hóa đơn VAT"
              />
            )}
          /> */}
        </Stack>
        <Stack
          direction="row"
          justifyContent={!isMobile ? 'rigth' : 'center'}
          mt={2}
        >
          <CustomButton
            content="Thêm mới"
            type="submit"
            theme="buttonCreateSm"
          />
        </Stack>
      </form>
    </>
  );
}
