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
  Checkbox,
  FormHelperText
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { resources } from 'resources';
import {
  MSG_TYPES,
  defaultDateFormat,
  defaultDateMask,
  onlyNumeric
} from 'utils';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { agentAction, cityAction } from 'redux/actions';
import { useEffect } from 'react';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { parse } from 'query-string';
import InfoChip from 'components/common/infochip';
import { CollapseList, CollapseListItem, NumberInput } from 'components/common';
import CustomButton from 'components/common/custom-button';
import { BreadCrumb, Page } from 'components/layout/common';

const defaultSize = 'small';
const defaultSpacing = 3;
const defaultSx = { width: '100%', background: 'white' };
const collapseWidth = '500px';
const BC_data = [{ label: 'Chỉnh sửa tài khoản đại lý' }];

const formDefaultValues = {
  user_id: '',
  agent_address: '',
  agent_name: '',
  agent_type_id: 0,
  contract_no: '',
  bank_account_name: '',
  bank_account_no: '',
  bank_name: '',
  code: '',
  id_card: '',
  city_id: '',
  // commission_type_id: '',
  // description: '',
  parent_id: 0,
  contract_date: null,
  is_active: false,
  customer_id: '',
  payment_account: ''
  // is_reviewed: false
  // is_interviewed: false,
  // commission_approved: false,
  // is_vat: false
};

const schema = yup
  .object({
    agent_address: yup.string(),
    agent_name: yup.string().required(resources.agent.agentNameIsRequired),
    city_id: yup
      .string()
      .test(
        'is-valid-city-id',
        resources.agent.cityIdIsRequired,
        value => !(+value <= 0 || value === '')
      )
      .required(resources.agent.cityIdIsRequired)
  })
  .required();

const EditAgent = () => {
  const router = useRouter();
  const dispatch = useDispatch();

  const { agent } = useSelector(state => state.agent.getAgent);
  const {
    getCommissionTypes: { commissionTypes }
  } = useSelector(state => state.agent);
  const { loading, message: updateAgentMessage } = useSelector(
    state => state.agent.updateAgent
  );

  const { cities } = useSelector(state => state.city);

  const getCities = () => {
    dispatch(cityAction.getCities.request());
  };

  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors }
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
    getCommissionTypes();
  }, []);

  // Reset form nếu lấy được data.
  useEffect(() => {
    if (agent) {
      reset({ ...formDefaultValues, ...agent });
    }
  }, [agent]);

  // clear message update
  useEffect(() => {
    return () => dispatch(agentAction.clearUpdateAgentMessage());
  }, []);

  // reset store Agent
  useEffect(() => {
    return () => dispatch(agentAction.clearGetAgent());
  }, []);

  // Thông báo Update.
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

  const getCommissionTypes = () =>
    dispatch(agentAction.getCommissionTypes.request());

  const onSubmit = data => {
    dispatch(agentAction.updateAgent.request(data));
  };

  return (
    <>
      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={defaultSpacing} sx={{ maxWidth: 500 }}>
            <CollapseList title="Thông tin" maxWidth={collapseWidth}>
              {watch('parent_id') > 0 && (
                <CollapseListItem>
                  <Controller
                    name="parent_name"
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
                </CollapseListItem>
              )}
              {!!agent?.customer_id && (
                <CollapseListItem>
                  <Controller
                    name="customer_id"
                    control={control}
                    render={({ field }) => (
                      <NumberInput
                        {...field}
                        showFormattedValue={false}
                        sx={defaultSx}
                        label="Mã khách hàng"
                        size={defaultSize}
                      />
                    )}
                  />
                </CollapseListItem>
              )}

              {!!agent?.contract_no && (
                <CollapseListItem>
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
                </CollapseListItem>
              )}

              {!!agent?.contract_date && (
                <CollapseListItem>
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
                          <TextField
                            {...params}
                            size={defaultSize}
                            sx={defaultSx}
                          />
                        )}
                      />
                    )}
                  />
                </CollapseListItem>
              )}

              <CollapseListItem>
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
              </CollapseListItem>

              <CollapseListItem>
                <Controller
                  name="id_card"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      sx={defaultSx}
                      label="CMND/CCCD"
                      size={defaultSize}
                      onChange={e => {
                        const value = e.target.value;
                        if (value == '' || onlyNumeric.test(value)) {
                          field.onChange(e);
                        }
                      }}
                    />
                  )}
                />
              </CollapseListItem>

              <CollapseListItem>
                <Controller
                  name="payment_account"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      sx={defaultSx}
                      label="Tài khoản thanh toán"
                      size={defaultSize}
                      inputProps={{ maxLength: 12 }}
                    />
                  )}
                />
              </CollapseListItem>

              <CollapseListItem>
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
              </CollapseListItem>

              <CollapseListItem>
                <FormControl sx={defaultSx} error={!!errors.city_id}>
                  <InputLabel id="city_id_label">Tỉnh/Thành</InputLabel>
                  <Controller
                    name="city_id"
                    control={control}
                    render={({
                      field: { value, name, ref, onBlur, onChange }
                    }) => (
                      <>
                        <Select
                          value={value || ''}
                          id={name}
                          inputRef={ref}
                          onBlur={onBlur}
                          onChange={onChange}
                          labelId="city_id_label"
                          label="Tỉnh/Thành"
                          variant="outlined"
                          size={defaultSize}
                        >
                          {cities.map(option => (
                            <MenuItem key={option.id} value={option.id}>
                              {option.name}
                            </MenuItem>
                          ))}
                        </Select>
                        {!!errors.city_id && (
                          <FormHelperText style={{ color: '#d32f2f' }}>
                            {errors.city_id?.message}
                          </FormHelperText>
                        )}
                      </>
                    )}
                  />
                </FormControl>
              </CollapseListItem>
            </CollapseList>

            {(!!agent?.bank_account_no ||
              !!agent?.bank_account_name ||
              !!agent?.bank_name) && (
              <CollapseList
                title="Thông tin tài khoản"
                maxWidth={collapseWidth}
              >
                {!!agent?.bank_account_no && (
                  <CollapseListItem>
                    <Controller
                      name="bank_account_no"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="Số tài khoản ngân hàng"
                          inputProps={{ maxLength: 50 }}
                          sx={defaultSx}
                          size={defaultSize}
                          onChange={e => {
                            const value = e.target.value;
                            if (value == '' || onlyNumeric.test(value)) {
                              field.onChange(e);
                            }
                          }}
                        />
                      )}
                    />
                  </CollapseListItem>
                )}

                {!!agent?.bank_account_name && (
                  <CollapseListItem>
                    <Controller
                      name="bank_account_name"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="Tên chủ tài khoản ngân hàng"
                          inputProps={{ maxLength: 80 }}
                          sx={defaultSx}
                          size={defaultSize}
                        />
                      )}
                    />
                  </CollapseListItem>
                )}

                {!!agent?.bank_name && (
                  <CollapseListItem>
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
                          size={defaultSize}
                        />
                      )}
                    />
                  </CollapseListItem>
                )}
              </CollapseList>
            )}
            {/* <FormControl>
              <InputLabel id="commission_type_id_label">
                Hình thức nhận hoa hồng
              </InputLabel>
              <Controller
                name="commission_type_id"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="commission_type_id_label"
                    label="Hình thức nhận hoa hồng"
                    sx={defaultSx}
                    size={defaultSize}
                  >
                    {commissionTypes.map(item => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.name}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl> */}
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
            {/* <Controller
                name="commission_approved"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={<Checkbox {...field} checked={field.value} />}
                    label="Duyệt hoa hồng"
                  />
                )}
            /> */}
            {/* 
            <div>
              <InfoChip
                label="duyệt hoa hồng"
                created_by={agent?.commission_approved_by}
                createddate={agent?.commission_approved_at}
              />
            </div> */}

            {/* <Controller
                name="is_interviewed"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={<Checkbox {...field} checked={field.value} />}
                    label="Phỏng vấn"
                  />
                )}
            /> */}

            {/* <Controller
              name="interviewed_date"
              control={control}
              render={({ field }) => (
                <DatePicker
                  {...field}
                  label="Ngày phỏng vấn"
                  inputFormat={defaultDateFormat}
                  renderInput={props => (
                    <TextField
                      {...props}
                      size={defaultSize}
                      sx={defaultSx}
                      error={!!errors.interviewed_date}
                      helperText={errors.interviewed_date?.message}
                    />
                  )}
                />
              )}
            /> */}

            {/* <Controller
                name="is_reviewed"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={<Checkbox {...field} checked={field.value} />}
                    label="Xét duyệt"
                  />
                )}
            /> */}

            {/* <Controller
              name="reviewed_date"
              control={control}
              render={({ field }) => (
                <DatePicker
                  {...field}
                  label="Ngày xét duyệt"
                  inputFormat={defaultDateFormat}
                  renderInput={props => (
                    <TextField
                      {...props}
                      size={defaultSize}
                      sx={defaultSx}
                      error={!!errors.reviewed_date}
                      helperText={errors.reviewed_date?.message}
                    />
                  )}
                />
              )}
            /> */}

            <Controller
              name="created"
              control={control}
              render={({ field }) => (
                <DatePicker
                  {...field}
                  label="Ngày tạo"
                  inputFormat={defaultDateFormat}
                  disabled
                  renderInput={props => (
                    <TextField {...props} size={defaultSize} sx={defaultSx} />
                  )}
                />
              )}
            />

            <Controller
              name="is_active"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      {...field}
                      disabled={true}
                      checked={field.value}
                    />
                  }
                  label="Kích hoạt đại lý"
                />
              )}
            />

            <Stack
              spacing={defaultSpacing}
              direction="row"
              sx={{ marginTop: 2 }}
              justifyContent="space-between"
            >
              <CustomButton
                theme="buttonBackSm"
                content="Quay lại"
                onClick={() => router.back()}
              />
              <CustomButton
                type="submit"
                theme="buttonUpdateSm"
                content="Lưu"
              />
            </Stack>
          </Stack>
        </form>
      </Page>
    </>
  );
};

export default EditAgent;
