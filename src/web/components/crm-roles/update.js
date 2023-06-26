import {
  Checkbox,
  FormControlLabel,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { CustomButton, Modal } from 'components/common';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { crmRoleAction } from 'redux/actions';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

const defaultSx = { width: 250, background: 'white' };
const defaultSize = 'small';

const defaultUpdateValues = {
  id: 0,
  parent_id: 0,
  name: '',
  code: '',
  is_active: true,
  is_node: true
};

const updateSchema = yup.object({
  name: yup.string().required('Thiếu thông tin Tên')
});

const UpdateCrmRole = () => {
  const dispatch = useDispatch();

  const {
    modalState: { selectedCrmRole, openUpdate }
  } = useSelector(s => s.crmRole);

  const { control, handleSubmit, reset } = useForm({
    defaultValues: defaultUpdateValues,
    mode: 'onBlur',
    resolver: yupResolver(updateSchema)
  });

  useEffect(() => {
    if (selectedCrmRole) {
      reset({ ...defaultUpdateValues, ...selectedCrmRole });
    } else {
      reset({ ...defaultUpdateValues });
    }
  }, [selectedCrmRole]);

  const onUpdate = data => {
    dispatch(crmRoleAction.updateCrmRole.request(data));
  };

  const onCloseUpdate = () => {
    dispatch(crmRoleAction.toggleModalUpdate({ open: false }));
  };

  return (
    <Modal
      isVisible={openUpdate}
      isShowButtonClose
      onClose={onCloseUpdate}
      renderHeader={() => (
        <Typography variant="h5">Sửa {selectedCrmRole?.name}</Typography>
      )}
      renderContent={() => (
        <form onSubmit={handleSubmit(onUpdate)}>
          <Stack spacing={2}>
            <Controller
              name="code"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Code"
                  size={defaultSize}
                  disabled
                />
              )}
            />

            <Controller
              name="name"
              control={control}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Tên"
                  size={defaultSize}
                  error={!!error}
                  helperText={error?.message}
                />
              )}
            />

            <Controller
              name="is_active"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  disabled
                  control={<Checkbox {...field} checked={field.value} />}
                  label="Hiển thị"
                />
              )}
            />

            <Controller
              name="is_node"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Checkbox disabled {...field} checked={field.value} />
                  }
                  label="Cấp con nhỏ nhất"
                />
              )}
            />

            <CustomButton content="Lưu" type="submit" />
          </Stack>
        </form>
      )}
    />
  );
};

export default UpdateCrmRole;
export { UpdateCrmRole };
