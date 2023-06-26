import {
  Checkbox,
  FormControlLabel,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { CustomButton, Modal, SelectFilter } from 'components/common';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { crmRoleAction } from 'redux/actions';
import { toast } from 'react-toastify';
import { crmRoleService } from 'services';
import { resources } from 'resources';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { MSG_TYPES } from 'utils';

const defaultSx = { width: 250, background: 'white' };
const defaultSize = 'small';

const addDefaultValues = {
  parent_id: 0,
  name: '',
  is_active: true
};

const addSchema = yup.object({
  parent_id: yup.number().moreThan(0, 'Thiếu thông tin Cấp cha'),
  name: yup.string().required('Thiếu thông tin Tên')
});

const AddCrmRole = ({ open, onClose }) => {
  const dispatch = useDispatch();

  const {
    addCrmRole: { loading, message }
  } = useSelector(s => s.crmRole);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues: addDefaultValues,
    resolver: yupResolver(addSchema),
    mode: 'onBlur'
  });

  const [crmRoleRoots, setCrmRoleRoots] = useState([]);

  useEffect(() => {
    if (open && crmRoleRoots.length === 0) {
      getCrmRoleRoots();
    }
  }, [open]);

  useEffect(() => {
    if (open) {
      reset({ ...addDefaultValues });
    }
  }, [open]);

  useEffect(() => {
    const { type, content } = message;
    if (content) {
      toast(content, { type });
    }

    if (type === MSG_TYPES.SUCCESS) {
      onClose();
    }
  }, [message]);

  const getCrmRoleRoots = async () => {
    const { response, success } = await crmRoleService.getCrmRolesByParent({
      parent_id: 0
    });
    if (success) {
      setCrmRoleRoots(response);
    } else {
      toast.error(response?.message || resources.generalError);
    }
  };

  const onAddCrmRole = data => {
    dispatch(crmRoleAction.addCrmRole.request(data));
  };

  return (
    <Modal
      isVisible={open}
      isShowButtonClose
      onClose={onClose}
      renderHeader={() => (
        <Typography variant="h5">Thêm mới Crm role</Typography>
      )}
      renderContent={() => (
        <form onSubmit={handleSubmit(onAddCrmRole)}>
          <Stack spacing={2}>
            <SelectFilter
              label="Cấp cha"
              value={watch('parent_id')}
              onChange={v => setValue('parent_id', v)}
              dataSource={crmRoleRoots}
              attribute={{ label: 'name', value: 'id' }}
              sx={defaultSx}
              size={defaultSize}
              error={!!errors.parent_id}
              errorMessage={errors.parent_id?.message}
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
                  control={<Checkbox {...field} checked={field.value} />}
                  label="Hiển thị"
                />
              )}
            />

            <CustomButton content="Thêm mới" type="submit" loading={loading} />
          </Stack>
        </form>
      )}
    />
  );
};

export default AddCrmRole;
export { AddCrmRole };
