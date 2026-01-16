import { Stack, TextField, InputAdornment } from '@mui/material';
import { CustomButton, SelectFilter } from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';
import Head from 'next/head';
import React, { useEffect, useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { MSG_TYPES, livetreamSources } from 'utils';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { classifiedAction } from 'redux/actions';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import CloseIcon from '@mui/icons-material/Close';

const defaultSx = { width: 300, background: 'white' };
const defaultSize = 'small';
const defaultSxFilterInput = { width: 550, background: 'white' };
const bodyMaxLength = 2000;

const BC = [{ label: 'Thêm danh sách tin đăng livestream' }];

const defaultValues = {
  livestream_source: livetreamSources[0].value,
  classified_ids: ''
};

const schema = yup.object().shape({
  livestream_source: yup.number().required('Bạn chưa chọn nguồn livestream'),
  classified_ids: yup.string().required('Bạn chưa nhập danh sách id tin đăng')
});

const ClassifiedsLivestream = () => {
  const isMobile = useIsMobile();
  const dispatch = useDispatch();

  const {
    classifiedsLivestream: { loading, message: messageAdd }
  } = useSelector(state => state.classified);

  const {
    control,
    reset,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isDirty }
  } = useForm({
    mode: 'onBlur',
    defaultValues: defaultValues,
    resolver: yupResolver(schema)
  });

  // Clear messages on unmount
  useEffect(() => {
    return () => {
      dispatch(classifiedAction.cleanAddClassifiedsLivestream());
    };
  }, []);

  useEffect(() => {
    if (messageAdd?.content) {
      const { type, content } = messageAdd;
      const onClose = () =>
        dispatch(classifiedAction.cleanAddClassifiedsLivestream());
      toast(content, { type, onClose });
      if (messageAdd.type === MSG_TYPES.SUCCESS) {
        reset(defaultValues);
      }
    }
  }, [messageAdd]);

  const onSubmit = data => {
    dispatch(classifiedAction.addClassifiedsLivestream.request(data));
  };

  const handleDeleteValue = name => {
    setValue(name, '', { shouldDirty: true });
  };

  // Submit button
  const btnAdd = useMemo(() => {
    return (
      <Stack
        sx={!isMobile ? defaultSxFilterInput : defaultSx}
        direction={'row'}
        justifyContent={'space-between'}
        alignItems={'center'}
        spacing={2}
      >
        <CustomButton
          content="Lưu"
          type="submit"
          loading={loading}
          disabled={!isDirty}
          showOnlyStartIcon={isMobile}
        />
      </Stack>
    );
  }, [loading, isDirty, isMobile]);

  return (
    <>
      <Head>
        <title>Thêm danh sách tin đăng livestream</title>
      </Head>
      <Page BreadcrumbRender={<BreadCrumb options={BC} />}>
        <Box fullWidth>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack
              direction={'column'}
              spacing={2}
              alignItems={!isMobile ? 'flex-start' : 'center'}
            >
              <SelectFilter
                label="Nguồn livestream"
                value={watch('livestream_source')}
                onChange={v =>
                  setValue('livestream_source', Number(v), {
                    shouldDirty: true
                  })
                }
                dataSource={livetreamSources}
                sx={!isMobile ? defaultSxFilterInput : defaultSx}
                size={defaultSize}
                error={!!errors.livestream_source}
                helperText={errors.livestream_source?.message}
              />

              <Controller
                name="classified_ids"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    multiline
                    minRows={3}
                    label={'Danh sách id tin đăng livestream'}
                    size={defaultSize}
                    inputProps={{ maxLength: bodyMaxLength }}
                    error={!!errors.classified_ids}
                    helperText={errors.classified_ids?.message}
                    sx={!isMobile ? defaultSxFilterInput : defaultSx}
                    InputProps={{
                      endAdornment: field.value && (
                        <InputAdornment position="end">
                          <CloseIcon
                            sx={{
                              cursor: 'pointer',
                              position: 'absolute',
                              top: '8.5px',
                              right: '14px'
                            }}
                            onClick={() => handleDeleteValue('classified_ids')}
                          />
                        </InputAdornment>
                      )
                    }}
                  />
                )}
              />
              {btnAdd}
            </Stack>
          </form>
        </Box>
      </Page>
    </>
  );
};

export default ClassifiedsLivestream;
