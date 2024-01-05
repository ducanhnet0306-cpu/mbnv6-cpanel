import { yupResolver } from '@hookform/resolvers/yup';
import { Stack, TextField, Typography } from '@mui/material';
import { CustomButton, Modal } from 'components/common';
import React, { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { crmRoleAction } from 'redux/actions';
import { MSG_TYPES } from 'utils';
import * as yup from 'yup';

const defaultSx = { width: 250, background: 'white' };
const defaultSize = 'small';

const addSchema = yup.object({
  name: yup.string().required('Thiếu thông tin Tên nhóm')
});

const AddGroup = () => {
  const dispatch = useDispatch();

  const {
    addCrmRole: { loading, message },
    modalState: { openAddGroup, selectedCrmRole }
  } = useSelector(s => s.crmRole);

  const defaultValues = {
    name: '',
    is_active: true
  };

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues: defaultValues,
    resolver: yupResolver(addSchema),
    mode: 'onBlur'
  });

  useEffect(() => {
    const { type, content } = message;
    if (content) {
      toast(content, { type });
    }
    if (type === MSG_TYPES.SUCCESS) {
      onCloseAddGroup();
    }
  }, [message]);

  const onCloseAddGroup = () => {
    reset({ ...defaultValues });
    dispatch(crmRoleAction.toggleModalAddGroup({ open: false }));
  };

  const onSubmit = data => {
    const params = {
      ...data,
      parent_id: selectedCrmRole?.id
    };
    dispatch(crmRoleAction.addCrmRole.request(params));
  };

  return (
    <Modal
      isVisible={openAddGroup}
      isShowButtonClose
      onClose={onCloseAddGroup}
      renderHeader={() => <Typography variant="h5">Thêm nhóm</Typography>}
      renderContent={() => (
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={2}>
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
            <CustomButton content="Thêm mới" type="submit" loading={loading} />
          </Stack>
        </form>
      )}
    ></Modal>
  );
};

export default AddGroup;
