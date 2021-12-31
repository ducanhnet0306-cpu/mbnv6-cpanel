import * as yup from 'yup';

import {
  Button,
  MenuItem,
  Modal,
  Paper,
  Stack,
  TextField
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';

import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import ImageModal from './image-modal';
import { Loading } from 'components/common';
import { de } from 'date-fns/locale';
import { resources } from 'resources';
import { stringify } from 'query-string';
import styles from 'pages/user/user-verification/user.module.scss';
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { userAction } from 'redux/actions';
import { yupResolver } from '@hookform/resolvers/yup';

const genders = [
  { value: 1, label: 'Nam' },
  { value: 0, label: 'Nữ' }
];

const editVerificationSchema = yup
  .object()
  .shape({
    id: yup.number().required(),
    customer_id: yup
      .number()
      .lessThan(1, resources.user.verificationCustomerIdIsInvalid),
    code: yup.string().max(20, resources.user.verificationCodeIsInvalid),
    full_name: yup
      .string()
      .max(50, resources.user.verificationFullNameIsInvalid),
    description: yup.string(),
    gender: yup
      .number()
      .min(0, resources.user.verificationGenderIsInvalid)
      .max(1, resources.user.verificationGenderIsInvalid),
    address: yup.string(),
    total_image: yup.number().min(0, resources.user)
  })
  .required();

const VerificationDetail = () => {
  const dispatch = useDispatch();

  const { verificationDetail, loading, open, message, lookupCustomer } =
    useSelector(state => state.user);

  const { code, code_type } = lookupCustomer;

  const { detail } = verificationDetail;

  const showModal = detail.images && detail.images.length;

  const router = useRouter();

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(editVerificationSchema),
    mode: 'onBlur',
    defaultValues: {
      id: 0,
      customer_id: 0,
      code: '',
      tax_code: '',
      full_name: '',
      gender: 0,
      images: [],
      address: '',
      total_image: 0
    }
  });

  // Functions
  const onSubmit = (data, e) => {
    e.preventDefault();

    const { user_id } = data;

    dispatch(userAction.editVerificationById.request({ ...data }));

    reset({ ...data }, { keepDirty: false });

    router.push(
      {
        pathname: '/user/user-verification',
        hash: 'edit' + stringify({ id: user_id })
      },
      undefined,
      { shallow: true }
    );
  };

  const handleClose = () => {
    dispatch(userAction.closeDetail());
    router.push(
      {
        pathname: '/user/user-verification',
        hash: stringify({ code, code_type })
      },
      null,
      {
        shallow: true
      }
    );
  };

  const handleDelete = e => {
    e.preventDefault();
    const id = getValues('id');
    dispatch(userAction.deleteVerificationById.request({ id }));
  };

  // Effects
  useEffect(() => {
    const { code } = lookupCustomer;
    reset({ ...verificationDetail.detail, code });
  }, []);

  return (
    <Modal open={verificationDetail.open} onClose={handleClose}>
      <Paper
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '95%',
          backgroundColor: 'white',
          borderRadius: 5,
          boxShadow: 24,
          padding: '3%'
        }}
      >
        <form className={styles.formStyle} onSubmit={handleSubmit(onSubmit)}>
          <Loading loading={loading} />
          <Stack direction="column" spacing={5}>
            <Controller
              name="code"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <TextField
                  id={name}
                  label="CCCD/Passport"
                  value={value}
                  type="text"
                  inputProps={{ maxLength: 150 }}
                  onChange={onChange}
                  onBlur={onBlur}
                  error={!!errors.code}
                  helperText={errors.code ? errors.code?.message : ''}
                  inputRef={ref}
                />
              )}
            />
            <Controller
              name="tax_code"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <TextField
                  id={name}
                  label="Mã số thuế"
                  value={value}
                  type="text"
                  inputProps={{ maxLength: 150 }}
                  onChange={onChange}
                  onBlur={onBlur}
                  error={!!errors.tax_code}
                  helperText={errors.tax_code ? errors.tax_code?.message : ''}
                  inputRef={ref}
                />
              )}
            />
            <Controller
              name="full_name"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <TextField
                  id={name}
                  label="Họ và tên"
                  value={value}
                  type="text"
                  inputProps={{ maxLength: 150 }}
                  onChange={onChange}
                  onBlur={onBlur}
                  error={!!errors.full_name}
                  helperText={errors.full_name ? errors.full_name?.message : ''}
                  inputRef={ref}
                />
              )}
            />
            <Controller
              name="gender"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <TextField
                  select
                  id={name}
                  label="Giới tính"
                  value={value}
                  type="number"
                  inputProps={{ maxLength: 150 }}
                  onChange={onChange}
                  onBlur={onBlur}
                  error={!!errors.gender}
                  helperText={errors.gender ? errors.gender?.message : ''}
                  inputRef={ref}
                >
                  {genders.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
            <Controller
              name="address"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <TextField
                  id={name}
                  label="Địa chỉ"
                  value={value}
                  type="text"
                  inputProps={{ maxLength: 150 }}
                  onChange={onChange}
                  onBlur={onBlur}
                  error={!!errors.address}
                  helperText={errors.address ? errors.address?.message : ''}
                  inputRef={ref}
                />
              )}
            />
            {showModal && (
              <Button
                variant="outlined"
                startIcon={<AddPhotoAlternateIcon />}
                sx={{ maxWidth: 200, alignSelf: 'flex-start' }}
                onClick={() => dispatch(userAction.toggleImage())}
              >
                Hình ảnh
              </Button>
            )}
            <Stack direction="row" spacing={6} sx={{ alignSelf: 'flex-end' }}>
              <Button
                type="submit"
                variant="contained"
                sx={{ maxWidth: 200 }}
                color="primary"
                disabled={!isDirty || isSubmitting}
              >
                Áp dụng
              </Button>{' '}
              <Button
                variant="contained"
                sx={{ maxWidth: 200 }}
                onClick={handleDelete}
                color="error"
              >
                Xoá xác thực
              </Button>
            </Stack>
          </Stack>
        </form>

        {showModal && <ImageModal />}
      </Paper>
    </Modal>
  );
};

export default VerificationDetail;
