import { LoadingButton, DatePicker } from '@mui/lab';
import {
  Button,
  Stack,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox
} from '@mui/material';
import { MainContent } from 'components/layout/common';
import Head from 'next/head';
import { Controller, useForm } from 'react-hook-form';
import { resources } from 'resources';
import {
  formatDateTime,
  MSG_TYPES,
  isDateValid,
  defaultDateFormat,
  defaultDateMask
} from 'utils';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { agentAction, cityAction } from 'redux/actions';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { parse } from 'query-string';
import InfoChip from 'components/common/infochip';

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

const formDefaultValues = {
  user_id: '',
  agent_address: '',
  agent_name: '',
  agent_type_id: 0,
  contract_no: '',
  bank_account_name: '',
  bank_account_no: '',
  bank_name: '',
  city_id: '',
  commission_type_id: '',
  description: '',
  parent_id: 0,
  contract_date: null,
  is_active: false
};

const schema = yup
  .object({
    agent_address: yup.string(),
    agent_name: yup.string().required(resources.agent.agentNameIsRequired),
    agent_type_id: yup.number().required(resources.agent.agentTypeIdIsRequired),
    bank_account_name: yup.string(),
    bank_name: yup.string(),
    city_id: yup.string().required(resources.agent.cityIdIsRequired),
    commission_type_id: yup.string(),
    description: yup.string(),
    parent_id: yup.number().required(resources.agent.parentIdIsRequired)
  })
  .required();

const EditAgent = () => {
  const router = useRouter();
  const dispatch = useDispatch();

  const { agent, message: getAgentMessage } = useSelector(
    state => state.agent.getAgent
  );

  const { loading, message: updateAgentMessage } = useSelector(
    state => state.agent.updateAgent
  );

  let agentItems = agent || [];

  const { cities } = useSelector(state => state.city);

  const getCities = () => {
    dispatch(cityAction.getCities.request());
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
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  // Lấy id từ route.
  useEffect(() => {
    if (location.hash) {
      const { id } = parse(location.hash, { parseNumbers: true });

      if (id) {
        dispatch(agentAction.getAgent.request({ id }));
      }
    }
    getCities();
  }, []);

  // Reset form nếu lấy được data.
  useEffect(() => {
    if (agent) {
      reset({ ...agent });
    }
  }, [agent]);

  // Thông báo lấy data.
  // useEffect(() => {
  //     if (getAgentMessage.content) {
  //         const { type, content } = getAgentMessage;
  //         const onClose = () =>
  //             dispatch(agentAction.clearGetAgentMessage());
  //         toast(content, { type, onClose });
  //     }
  // }, [getAgentMessage]);

  //Thông báo Update.
  useEffect(() => {
    if (updateAgentMessage.content) {
      const { type, content } = updateAgentMessage;
      const onClose = () => dispatch(agentAction.clearUpdateAgentMessage());
      toast(content, { type, onClose });

      // Nếu update thành công thì refresh data.
      if (agent && updateAgentMessage.type === MSG_TYPES.SUCCESS) {
        dispatch(agentAction.getAgent.request({ id: agent.user_id }));
      }
    }
  }, [updateAgentMessage]);

  const onSubmit = data => {
    dispatch(agentAction.updateAgent.request(data));
  };

  return (
    <>
      <MainContent>
        <h1>Chỉnh sửa tài khoản đại lý</h1>
        <br />
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={defaultSpacing}>
            <Controller
              name="user_id"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Mã"
                  size={defaultSize}
                  disabled
                />
              )}
            />

            <Controller
              name="parent_id"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Đại lý cấp cha"
                  value={field.value || ''}
                  size={defaultSize}
                  disabled
                  inputRef={field.ref}
                />
              )}
            />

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

            <Controller
              name="commission_type_id"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Hình thức nhận hoa hồng"
                  type="text"
                  sx={defaultSx}
                  disabled
                />
              )}
            />

            <FormControlLabel
              control={
                <Checkbox
                  checked={agentItems.commission_approved ? true : false}
                  sx={{ width: 50 }}
                  disabled
                />
              }
              label="Duyệt hoa hồng"
            />

            <Stack sx={{ mb: 2 }} gap={2} direction="row" flexWrap="wrap">
              <InfoChip
                label="duyệt hoa hồng"
                created_by={agentItems.commission_approved_by}
                createddate={agentItems.commission_approved_at}
              />
            </Stack>

            <FormControlLabel
              control={
                <Checkbox
                  checked={agentItems.is_interviewed ? true : false}
                  sx={{ width: 50 }}
                  disabled
                />
              }
              label="Phỏng vấn"
            />

            <TextField
              label="Ngày phỏng vấn"
              value={formatDateTime(agentItems.interviewed_date)}
              sx={defaultSx}
              disabled
            />

            <FormControlLabel
              control={
                <Checkbox
                  checked={agentItems.is_reviewed ? true : false}
                  sx={{ width: 50 }}
                  disabled
                />
              }
              label="Xét duyệt"
            />

            <TextField
              label="Ngày xét duyệt"
              value={formatDateTime(agentItems.reviewed_date)}
              sx={defaultSx}
              disabled
            />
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
};

export default EditAgent;
