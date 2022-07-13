import * as yup from 'yup';
import { useEffect, useState } from 'react';
import {
  Button,
  Checkbox,
  Container,
  FormControlLabel,
  FormGroup,
  Stack,
  TextField
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { parse } from 'query-string';
import { Confirmation } from 'components/common';
import { resources } from 'resources';
import { wardAction } from 'redux/actions';
import { yupResolver } from '@hookform/resolvers/yup';
import { MSG_TYPES, onlyNumeric } from 'utils';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { toast } from 'react-toastify';
import { LoadingButton } from '@mui/lab';

const formDefaultValues = {
  code: '',
  code_url: '',
  iso_code: '',
  name: '',
  postal_code: '',
  sort: 0,
  enabled: false
};

const schema = yup
  .object()
  .shape({
    code: yup
      .string()
      .required(resources.ward.wardCodeIsRequired)
      .min(6, resources.ward.wardCodeIsInvalid)
      .matches(onlyNumeric, resources.ward.wardCodeIsInvalid),
    code_url: yup.string(),
    name: yup.string().required(resources.ward.wardNameIsRequired),
    postal_code: yup
      .string()
      .required(resources.ward.wardPostalCodeIsRequired)
      .min(5, resources.ward.wardPostalCodeIsInvalid)
      .matches(onlyNumeric, resources.ward.wardPostalCodeIsInvalid),
    sort: yup.number().min(0, resources.ward.wardSortIsInvalid)
  })
  .required();

const Ward = ({ isAdd }) => {
  const router = useRouter();
  const dispatch = useDispatch();

  const {
    wardById,
    message: getWardMessage,
    modifyWard: { loading, message: modifyWardMessage }
  } = useSelector(state => state.ward);

  const [districtId, setDistrictId] = useState(0);
  const [pageTitle] = useState(
    (isAdd ? 'Thêm mới' : 'Chỉnh sửa') + ' phường/xã'
  );
  const [getWardError, setGetWardError] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onBlur',
    defaultValues: formDefaultValues
  });

  // Clear store when unmount.
  useEffect(() => {
    return () => dispatch(wardAction.clearAllModifyWard());
  }, []);

  // Lấy id từ route.
  useEffect(() => {
    if (location.hash) {
      const { id, districtId } = parse(location.hash, { parseNumbers: true });
      if (id > 0) {
        getWard(id);
      }
      if (districtId > 0) {
        setDistrictId(districtId);
      }
    }
  }, []);

  // Reset form nếu lấy được data.
  useEffect(() => {
    if (wardById) {
      reset({ ...formDefaultValues, ...wardById });
    }
  }, [wardById]);

  // Thông báo lấy data.
  useEffect(() => {
    if (getWardMessage) {
      const { type, content } = getWardMessage;
      if (type === MSG_TYPES.ERROR) {
        setGetWardError(true);
        toast(content, { type });
      } else {
        setGetWardError(false);
      }
    }
  }, [getWardMessage]);

  // Thông báo Add/Update.
  useEffect(() => {
    const { type, content } = modifyWardMessage;
    if (content) {
      toast(content, { type });
    }

    if (type === MSG_TYPES.SUCCESS) {
      if (isAdd) {
        setOpenConfirm(true);
      } else if (wardById) {
        getWard(wardById.id);
      }
    }
  }, [modifyWardMessage]);

  const getWard = id => {
    dispatch(wardAction.getWard.request({ id }));
  };

  const onSubmit = (data, e) => {
    if (isAdd) {
      dispatch(
        wardAction.addWard.request({ ...data, district_id: districtId })
      );
    } else {
      dispatch(wardAction.editWard.request(data));
    }
  };

  const onConfirmAdd = () => {
    reset({ ...formDefaultValues });
    setOpenConfirm(false);
  };

  const disabledSubmit = () => {
    if (isAdd) {
      return !isDirty;
    } else {
      return getWardError || (!getWardError && !isDirty);
    }
  };

  const onBackToList = () => {
    router.back();
  };

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
      </Head>

      <Container maxWidth="sm">
        <h1>{pageTitle}</h1>

        <br />

        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={2}>
            <Controller
              name="code"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="text"
                  label="Code"
                  inputProps={{ maxLength: 6 }}
                  error={!!errors.code}
                  helperText={errors.code?.message}
                  inputRef={field.ref}
                />
              )}
            />

            <Controller
              name="code_url"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="text"
                  label="Code URL"
                  inputProps={{ maxLength: 100 }}
                  error={!!errors.code_url}
                  helperText={errors.code_url?.message}
                  inputRef={field.ref}
                />
              )}
            />

            <Controller
              name="iso_code"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="text"
                  label="ISO Code"
                  inputProps={{ maxLength: 10 }}
                  error={!!errors.iso_code}
                  helperText={errors.iso_code?.message}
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
                  type="text"
                  label="Name"
                  inputProps={{ maxLength: 100 }}
                  error={!!errors.name}
                  helperText={errors.name?.message}
                  inputRef={field.ref}
                />
              )}
            />

            <Controller
              name="postal_code"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="text"
                  label="Postal Code"
                  inputProps={{ maxLength: 5 }}
                  error={!!errors.postal_code}
                  helperText={errors.postal_code?.message}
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
                    label="Hiệu lực"
                  />
                </FormGroup>
              )}
            />

            <Controller
              name="sort"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  label="Sort"
                  error={!!errors.sort}
                  helperText={errors.sort?.message}
                  inputRef={field.ref}
                />
              )}
            />

            <LoadingButton
              type="submit"
              variant="contained"
              color="primary"
              loading={loading}
              disabled={disabledSubmit()}
            >
              {isAdd ? 'Thêm mới' : 'Chỉnh sửa'}
            </LoadingButton>

            <Button
              style={{ height: '3.5rem' }}
              variant="contained"
              onClick={onBackToList}
            >
              Quay lại
            </Button>
          </Stack>
        </form>
      </Container>

      <Confirmation
        title="Xác nhận tiếp tục thêm mới"
        content={`Chọn "Xác nhận" để tiếp tục thêm mới, "Hủy" để quay về danh sách`}
        onConfirm={onConfirmAdd}
        onCancel={onBackToList}
        open={openConfirm}
      />
    </>
  );
};

export default Ward;
