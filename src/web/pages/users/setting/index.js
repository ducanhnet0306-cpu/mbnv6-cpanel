import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import {
  Stack,
  Button,
  TextField,
  Checkbox,
  FormControlLabel
} from '@mui/material';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { userSettingAction } from 'redux/actions';
import { Controller, useForm } from 'react-hook-form';
import { Loading } from 'components/common';

// Schema
const numberSchema = yup.number().typeError('Phải là số');

const schema = yup
  .object()
  .shape({
    post_free: numberSchema,
    post_limit: numberSchema,
    post_spam_score: numberSchema
  })
  .required();

// Define form value
const defaultValues = {
  post_auto_approved: true,
  post_free: 0,
  post_limit: 0,
  post_indexed: true,
  post_hidden_phone: true,
  post_hidden_microsite: true,
  post_spam_score: 0,
  receive_bulletin: true
};

// Main
export default function UsersSetting() {
  // state
  const dispatch = useDispatch();

  const [id, setId] = useState('');
  const currentParamsRef = useRef({});

  const { getById, putById } = useSelector(x => x.userSetting);

  const { result: userSetting } = getById;

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onBlur',
    defaultValues
  });

  // effect

  useEffect(() => {
    return () => dispatch(userSettingAction.resetState);
  }, []);

  // Handle initial data successfully
  useEffect(() => {
    if (userSetting) {
      reset({ ...userSetting });
    }
  }, [userSetting]);

  // Handle error of getById action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = getById;
    if (!loading && type) {
      toast.error(message);
    }
  }, [getById.loading]);

  // Handle error of putById action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = putById;
    if (!loading && type) {
      toast.error(message);
    }
  }, [putById.loading]);

  // Handle success of putById action
  useEffect(() => {
    const { result } = putById;
    if (result) {
      const { message } = result;
      toast.success(message);
      dispatch(userSettingAction.getById.request(currentParamsRef.current));
    }
  }, [putById.result]);

  // function

  const handleBlur = useCallback(e => setId(e.target.value), []);
  const handleSearch = () => {
    if (!yup.number().isValidSync(id)) {
      toast.error('ID không hợp lệ');
      return;
    }
    currentParamsRef.current = { id: +id };
    dispatch(userSettingAction.getById.request(currentParamsRef.current));
  };

  const onSubmit = (data, e) => {
    e.preventDefault();

    const buildParams = {
      ...currentParamsRef.current,
      is_phone: data.post_hidden_phone,
      is_microsite: data.post_hidden_microsite,
      is_bulletin: data.receive_bulletin,
      is_indexed: data.post_indexed
    };

    dispatch(userSettingAction.putById.request(buildParams));
  };

  return (
    <Stack sx={{ mt: 2 }}>
      {/* Title */}
      <Stack gap={2} direction="row">
        <h1>Quản lý tài khoản - Cài đặt</h1>
      </Stack>
      <br />

      {/* Find */}
      <Stack sx={{ mb: 2 }} gap={2} direction="row" flexWrap="wrap">
        <TextField
          sx={{ minWidth: 224 }}
          label="ID user"
          variant="outlined"
          placeholder="Nhập vào ID của user"
          onBlur={handleBlur}
        />
        <Button variant="contained" color="primary" onClick={handleSearch}>
          Tìm kiếm
        </Button>
      </Stack>

      {userSetting && (
        <>
          {/* UserSetting Info */}
          <form id="edit-form" onSubmit={handleSubmit(onSubmit)}>
            <Loading loading={putById.loading} />

            <Stack sx={{ mb: 2 }} gap={2} direction="row" flexWrap="wrap">
              <Controller
                name="post_spam_score"
                control={control}
                render={({ field: { onChange, onBlur, value, ref, name } }) => (
                  <TextField
                    label="Số điểm spam"
                    onChange={onChange}
                    onBlur={onBlur}
                    value={value}
                    inputRef={ref}
                    error={!!errors[name]}
                    helperText={errors[name]?.message}
                    disabled
                  />
                )}
              />

              <Controller
                name="post_free"
                control={control}
                render={({ field: { onChange, onBlur, value, ref, name } }) => (
                  <TextField
                    sx={{ minWidth: 224 }}
                    label="Số lượng tin miễn phí"
                    onChange={onChange}
                    onBlur={onBlur}
                    value={value}
                    inputRef={ref}
                    error={!!errors[name]}
                    helperText={errors[name]?.message}
                    disabled
                  />
                )}
              />

              <Controller
                name="post_limit"
                control={control}
                render={({ field: { onChange, onBlur, value, ref, name } }) => (
                  <TextField
                    sx={{ minWidth: 224 }}
                    label="Số tin tối đa được đăng"
                    onChange={onChange}
                    onBlur={onBlur}
                    value={value}
                    inputRef={ref}
                    error={!!errors[name]}
                    helperText={errors[name]?.message}
                    disabled
                  />
                )}
              />
            </Stack>

            <Stack sx={{ mb: 2 }} gap={2} direction="row" flexWrap="wrap">
              <Controller
                name="post_hidden_microsite"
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
                    label="Hiển thị trang cá nhân"
                  />
                )}
              />

              <Controller
                name="post_hidden_phone"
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
                    label="Hiển thị số điện thoại"
                  />
                )}
              />

              <Controller
                name="receive_bulletin"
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
                    label="Nhận bản tin"
                  />
                )}
              />

              <Controller
                name="post_auto_approved"
                control={control}
                render={({ field: { onChange, onBlur, value, ref } }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        onChange={onChange}
                        checked={value}
                        inputRef={ref}
                        disabled
                      />
                    }
                    label="Đăng trước duyệt sau"
                  />
                )}
              />
              <Controller
                name="post_indexed"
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
                    label="SEO Index"
                  />
                )}
              />
            </Stack>
          </form>

          {/* Action */}
          <Stack>
            <Button
              sx={{ maxWidth: 415 }}
              variant="contained"
              color="success"
              disabled={!isDirty || isSubmitting}
              form="edit-form"
              type="submit"
            >
              Áp dụng
            </Button>
          </Stack>
        </>
      )}
    </Stack>
  );
}
