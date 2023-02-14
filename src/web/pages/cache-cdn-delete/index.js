import { FormControl, Select, Stack } from '@mui/material';
import { CustomButton, MultiInput, CollapseListItem } from 'components/common';
import { Box } from 'components/layout/common';
import { Controller, useForm } from 'react-hook-form';
import { cacheCDNAction } from 'redux/actions';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { useEffect } from 'react';

const formDefaultValues = {
  files: []
};

const defaultSpacing = 2;
const defaultSx = { width: '100%', background: 'white' };
const defaultSize = 'small';
const CacheCDNDelete = () => {
  const {
    control,
    handleSubmit,
    reset,
    getValues,
    setValue,
    watch,
    setError,
    clearErrors,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues: formDefaultValues,
    mode: 'onBlur'
  });

  const { deleteCacheCDN } = useSelector(state => state.cacheCDN);

  const dispatch = useDispatch();

  // Get data message.
  useEffect(() => {
    if (deleteCacheCDN.message.content) {
      const { content, type } = deleteCacheCDN.message;
      toast(content, { type });
      handleClean();
    }
  }, [deleteCacheCDN.message]);

  const handleClean = () => {
    dispatch(cacheCDNAction.cleanMessage());
  };

  const onSubmit = e => {
    e.preventDefault();
    handleSubmit(onSaveData)();
  };

  const onSaveData = data => {
    const body = {
      ...data
    };
    dispatch(cacheCDNAction.deleteCacheCDN.request(body));
  };

  return (
    <Box fullWidth>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={defaultSpacing}>
        <form onSubmit={onSubmit}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={defaultSpacing}
          >
            <FormControl sx={{ width: '200px' }}>
              <Controller
                name="files"
                control={control}
                render={({ field }) => (
                  <MultiInput
                    {...field}
                    sx={defaultSx}
                    label="Nhập đường dẫn"
                    size={defaultSize}
                  />
                )}
              />
            </FormControl>
            <CustomButton content={'Xóa'} type="submit" />
          </Stack>
        </form>
      </Stack>
    </Box>
  );
};

export default CacheCDNDelete;
