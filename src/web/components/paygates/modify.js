import * as yup from 'yup';
import { useEffect } from 'react';
import {
  Button,
  Container,
  Divider,
  MenuItem,
  Stack,
  TextField
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { MainContent } from 'components/layout/common';
import { resources } from 'resources';
import { paygateAction, sourceAction, userAction } from 'redux/actions';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';
import { onlyNumeric } from 'utils';

const schema = yup
  .object()
  .shape({
    source_id: yup
      .string()
      .required(resources.paygate.sourceIdIsRequired)
      .min(0, resources.paygate.sourceIdIsRequired),
    parent_id: yup
      .string()
      .required(resources.paygate.parentIdIsRequired)
      .min(0, resources.paygate.parentIdIsRequired),
    user_id: yup
      .string()
      .required(resources.paygate.userIdIsRequired)
      .min(0, resources.paygate.userIdIsRequired),
    code: yup.string().required(resources.paygate.codeIsRequired),
    name: yup.string().required(resources.paygate.nameIsRequired),
    account_no: yup.string(),
    debt_limit: yup
      .string()
      .matches(onlyNumeric, resources.paygate.debtLimitIsInvalid)
      .min(0, resources.paygate.debtLimitIsInvalid),
    enabled: yup.string().required(resources.paygate.statusIsRequired),
    sort: yup
      .string()
      .matches(onlyNumeric, resources.paygate.sortIsInvalid)
      .min(0, resources.paygate.sortIsInvalid)
  })
  .required();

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
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onBlur',
    defaultValues: {
      source_id: '',
      parent_id: '',
      user_id: '',
      code: '',
      name: '',
      account_no: '',
      debt_limit: 0,
      enabled: true,
      sort: 0
    }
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
    if (type === 'edit') reset({ ...result });
  }, [result]);

  useEffect(() => {
    if (type === 'edit') reset({ ...result });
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
    <MainContent>
      <Container maxWidth="sm">
        {type === 'add' ? (
          <h1>Thêm cổng thanh toán</h1>
        ) : (
          <h1>Chỉnh sửa cổng thanh toán</h1>
        )}

        <br />

        <form onSubmit={handleSubmit(onSubmit)}>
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
                    label="Kênh thanh toán"
                    value={field?.value || ''}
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
                    label="Cấp cha"
                    value={field?.value || ''}
                    error={!!errors.parent_id}
                    helperText={
                      errors.parent_id ? errors.parent_id?.message : ''
                    }
                    inputRef={field.ref}
                  >
                    {getWalletStaff?.results.map(x => (
                      <MenuItem key={`pid-${x.user_id}`} value={x.user_id}>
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
                    label="Nhân viên"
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
                    label="Mã cổng thanh toán"
                    value={field.value || ''}
                    inputProps={{ maxLength: 36 }}
                    error={!!errors.code}
                    helperText={errors.code ? errors.code?.message : ''}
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

              <Controller
                name="debt_limit"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    id={field.name}
                    type="number"
                    label="Hạn mức"
                    value={field.value || 0}
                    error={!!errors.debt_limit}
                    helperText={
                      errors.debt_limit ? errors.debt_limit?.message : ''
                    }
                    inputRef={field.ref}
                  />
                )}
              />

              <Controller
                name="sort"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    id={field.name}
                    type="number"
                    label="Vị trí"
                    value={field.value || 0}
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
                  <TextField
                    {...field}
                    select
                    id={field.name}
                    label="Trạng thái"
                    value={field?.value || ''}
                    error={!!errors.enabled}
                    helperText={errors.enabled ? errors.enabled?.message : ''}
                    inputRef={field.ref}
                  >
                    <MenuItem value="true">True</MenuItem>
                    <MenuItem value="false">False</MenuItem>
                  </TextField>
                )}
              />
            </>

            <Button
              type="submit"
              sx={{ height: '3.5rem' }}
              variant="contained"
              color="primary"
              disabled={!isDirty || isSubmitting}
            >
              {type === 'add' ? <>Thêm mới</> : <>Chỉnh sửa</>}
            </Button>

            <Button
              style={{ height: '3.5rem' }}
              variant="contained"
              onClick={() => router.push('/paygates')}
            >
              Quay Lại
            </Button>
          </Stack>
        </form>
      </Container>
    </MainContent>
  );
};

export default ModifyPaygates;
