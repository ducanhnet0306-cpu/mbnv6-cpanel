import * as yup from 'yup';
import { useEffect } from 'react';
import {
  Checkbox,
  Container,
  Divider,
  FormControlLabel,
  FormGroup,
  MenuItem,
  Stack,
  TextField
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { resources } from 'resources';
import { paygateAction, sourceAction, userAction } from 'redux/actions';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';
import { onlyNumeric } from 'utils';
import MoneyTextBox from 'components/common/money-textbox';
import { BreadCrumb, Page } from 'components/layout/common';
import { CustomButton } from 'components/common';

const formDefaultValues = {
  source_id: '',
  parent_id: '',
  user_id: '',
  code: '',
  name: '',
  account_no: '',
  debt_limit: 0,
  enabled: true,
  sort: 0
};

const schema = yup
  .object()
  .shape({
    source_id: yup
      .string()
      .required(resources.paygate.sourceIdIsRequired)
      .min(0, resources.paygate.sourceIdIsRequired),
    parent_id: yup.string().min(0, resources.paygate.parentIdIsRequired),
    user_id: yup
      .string()
      .required(resources.paygate.userIdIsRequired)
      .min(0, resources.paygate.userIdIsRequired),
    code: yup.string().required(resources.paygate.codeIsRequired),
    name: yup.string().required(resources.paygate.nameIsRequired),
    account_no: yup.string(),
    debt_limit: yup.number().min(0, resources.paygate.debtLimitIsInvalid),
    enabled: yup.bool(),
    sort: yup
      .string()
      .matches(onlyNumeric, resources.paygate.sortIsInvalid)
      .min(0, resources.paygate.sortIsInvalid)
  })
  .required();

const INPUT_SIZE = 'small';

const ModifyPaygates = ({ type }) => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const {
    modifyWalletPaygate,
    getWalletPaygate: { result },
    getWalletStaff
  } = useSelector(state => state.paygate);

  const { getAllSources } = useSelector(state => state.source);

  const { compactCpanels } = useSelector(state => state.user);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onBlur',
    defaultValues: formDefaultValues
  });

  const { id } = parse(location.hash, { parseNumbers: true });

  // Effects.
  useEffect(() => {
    dispatch(paygateAction.getWalletStaff.request());
    dispatch(sourceAction.getAllSources.request());
    dispatch(userAction.compactCpanels.request());

    if (type === 'edit') getWalletPaygate({ id });
  }, []);

  useEffect(() => {
    if (type === 'edit') reset({ ...formDefaultValues, ...result });
  }, [result]);

  useEffect(() => {
    if (modifyWalletPaygate.message.type)
      toast(modifyWalletPaygate.message.content);
  }, [modifyWalletPaygate.message.type]);

  // Functions.
  const getWalletPaygate = ({ id }) => {
    router.push({
      pathname: '/paygates/edit',
      hash: stringify({ id })
    });

    dispatch(paygateAction.getWalletPaygate.request({ id }));
  };

  const onSubmit = (data, e) => {
    e.preventDefault();

    if (type === 'add') {
      dispatch(
        paygateAction.addWalletPaygate.request({
          ...data,
          status: data.enabled
        })
      );
    } else {
      dispatch(
        paygateAction.editWalletPaygate.request({
          id: id,
          ...data,
          status: data.enabled
        })
      );
    }
  };

  // Render.
  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Page
          BreadcrumbRender={
            <BreadCrumb
              options={[
                { label: 'Hạn mức nhân viên' },
                { label: type === 'add' ? 'Thêm mới' : 'Chỉnh sửa' }
              ]}
            />
          }
        >
          <Container maxWidth="sm">
            <Stack spacing={2} divider={<Divider flexItem />}>
              <>
                <Controller
                  name="source_id"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      id={field.name}
                      size={INPUT_SIZE}
                      label="Loại"
                      value={field?.value || ''}
                      disabled={type === 'edit'}
                      error={!!errors.source_id}
                      helperText={
                        errors.source_id ? errors.source_id?.message : ''
                      }
                      inputRef={field.ref}
                    >
                      {getAllSources?.results.map(x => (
                        <MenuItem key={`sid-${x.id}`} value={x.id}>
                          {x.name}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />

                <Controller
                  name="parent_id"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      id={field.name}
                      size={INPUT_SIZE}
                      label="Cấp cha"
                      error={!!errors.parent_id}
                      helperText={errors.parent_id?.message}
                      inputRef={field.ref}
                    >
                      {getWalletStaff?.results.map(x => (
                        <MenuItem key={x.id} value={x.id}>
                          {x.name}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />

                <Controller
                  name="user_id"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      id={field.name}
                      size={INPUT_SIZE}
                      label="Nhân viên"
                      disabled={type === 'edit'}
                      value={field?.value || ''}
                      error={!!errors.user_id}
                      helperText={errors.user_id ? errors.user_id?.message : ''}
                      inputRef={field.ref}
                    >
                      {compactCpanels.map(x => (
                        <MenuItem key={`uid-${x.id}`} value={x.id}>
                          {x.user_name}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />

                <Controller
                  name="code"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      id={field.name}
                      size={INPUT_SIZE}
                      label="Mã cổng thanh toán"
                      value={field.value || ''}
                      inputProps={{ maxLength: 36 }}
                      error={!!errors.code}
                      helperText={errors.code?.message}
                      inputRef={field.ref}
                    />
                  )}
                />

                <Controller
                  name="name"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      id={field.name}
                      size={INPUT_SIZE}
                      label="Tên cổng thanh toán"
                      value={field.value || ''}
                      inputProps={{ maxLength: 150 }}
                      error={!!errors.name}
                      helperText={errors.name ? errors.name?.message : ''}
                      inputRef={field.ref}
                    />
                  )}
                />

                <Controller
                  name="account_no"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      id={field.name}
                      size={INPUT_SIZE}
                      label="Số TK"
                      value={field.value || ''}
                      inputProps={{ maxLength: 36 }}
                      error={!!errors.account_no}
                      helperText={
                        errors.account_no ? errors.account_no?.message : ''
                      }
                      inputRef={field.ref}
                    />
                  )}
                />

                <MoneyTextBox
                  value={watch('debt_limit')}
                  onChange={value =>
                    setValue('debt_limit', value, { shouldDirty: true })
                  }
                  error={!!errors.debt_limit}
                  helperText={errors.debt_limit?.message}
                  size={INPUT_SIZE}
                  sx={{}}
                  label="Hạn mức"
                />

                <Controller
                  name="sort"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      id={field.name}
                      size={INPUT_SIZE}
                      type="number"
                      label="Sắp xếp"
                      error={!!errors.sort}
                      helperText={errors.sort ? errors.sort?.message : ''}
                      inputRef={field.ref}
                    />
                  )}
                />

                <Controller
                  name="enabled"
                  control={control}
                  render={({ field }) => (
                    <FormGroup>
                      <FormControlLabel
                        control={<Checkbox {...field} checked={field.value} />}
                        label="Áp dụng"
                      />
                    </FormGroup>
                  )}
                />
              </>

              <Stack direction="row" justifyContent="space-between">
                <CustomButton
                  content="Quay lại"
                  theme="buttonBackSm"
                  onClick={() => router.push('/paygates')}
                />
                <CustomButton
                  content={type === 'add' ? 'Thêm mới' : 'Chỉnh sửa'}
                  theme="buttonCreateSm"
                  disabled={!isDirty || isSubmitting}
                  type="submit"
                />
              </Stack>
            </Stack>
          </Container>
        </Page>
      </form>
    </>
  );
};

export default ModifyPaygates;
