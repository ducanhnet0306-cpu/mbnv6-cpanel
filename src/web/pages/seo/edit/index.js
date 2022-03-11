import * as yup from 'yup';

import {
  Button,
  Stack,
  TextField,
  FormControlLabel,
  Checkbox
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { SnackbarWrapper } from 'components/common';
import { useDispatch, useSelector } from 'react-redux';

import { MainContent } from 'components/layout/common';
import { Title } from 'components/common/title';
import { seoAction } from 'redux/actions';
import { memo, useEffect } from 'react';
import styles from 'pages/functions/function.module.scss';
import EditorWrapper from 'components/common/editor';
import { toast } from 'react-toastify';

const editSeo = () => {
  const { items, open, message, status } = useSelector(state => state.seo);
  const dispatch = useDispatch();
  const onSubmit = (data, e) => {
    e.preventDefault();

    dispatch(seoAction.editSeo.request({ ...data }));

    reset(
      { ...null },
      {
        keepDirty: false,
        keepDefaultValues: true,
        keepValues: false
      }
    );
  };

  const handleClean = () => {
    dispatch(seoAction.cleanMessage());
  };
  useEffect(() => {
    if (message) {
      toast(message.content, {
        type: message.type,
        onClose: () => dispatch(seoAction.cleanMessage())
      });
    }
  }, [message]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    mode: 'onBlur',
    defaultValues: {
      title: '',
      head_title: '',
      keyword: '',
      description: ''
    }
  });

  return (
    <MainContent>
      <div style={{ paddingTop: 15 }}>
        <Title
          name="Cập nhật SEO"
          url={{
            pathname: '/seo'
            // hash: stringify({ offset, limit, keyword, is_active })
          }}
        />
        <form className={styles.formStyle} onSubmit={handleSubmit(onSubmit)}>
          {/* <Loading loading={loading} /> */}
          <Stack direction="column" spacing={5}>
            <Controller
              name="page"
              control={control}
              render={({ field: { onBlur, value, name, ref } }) => (
                <TextField
                  id="page"
                  label="Trang"
                  defaultValue="Test"
                  InputProps={{
                    readOnly: true
                  }}
                />
              )}
            />
            <Controller
              name="sector"
              control={control}
              render={({ field: { onBlur, value, name, ref } }) => (
                <TextField
                  id="sector"
                  label="Khu vực"
                  defaultValue="Test"
                  InputProps={{
                    readOnly: true
                  }}
                />
              )}
            />
            <Controller
              name="ward"
              control={control}
              render={({ field: { onBlur, value, name, ref } }) => (
                <TextField
                  id={name}
                  label="Phường"
                  defaultValue="Test"
                  InputProps={{
                    readOnly: true
                  }}
                />
              )}
            />
            <Controller
              name="brand"
              control={control}
              render={({ field: { onBlur, value, name, ref } }) => (
                <TextField
                  id={name}
                  label="Hãng/nhãn hiệu"
                  defaultValue="Test"
                  InputProps={{
                    readOnly: true
                  }}
                />
              )}
            />
            <Controller
              name="property"
              control={control}
              render={({ field: { onBlur, value, name, ref } }) => (
                <TextField
                  id="sector"
                  label="Loại/Kiểu BĐS"
                  defaultValue="Test"
                  InputProps={{
                    readOnly: true
                  }}
                />
              )}
            />
            <Controller
              name="title"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <TextField
                  id={name}
                  label="Title"
                  type="text"
                  value={value}
                  inputProps={{ maxLength: 150 }}
                  onChange={onChange}
                  onBlur={onBlur}
                  inputRef={ref}
                />
              )}
            />
            <Controller
              name="head_title"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <TextField
                  id={name}
                  label="Head Title"
                  value={value}
                  type="text"
                  onChange={onChange}
                  onBlur={onBlur}
                  inputRef={ref}
                />
              )}
            />
            <Controller
              name="keyword"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <TextField
                  id={name}
                  label="Keyword"
                  value={value}
                  onChange={onChange}
                  onBlur={onBlur}
                  inputRef={ref}
                />
              )}
            />
            <Controller
              name="description"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <TextField
                  id={name}
                  label="Description"
                  value={value}
                  onChange={onChange}
                  onBlur={onBlur}
                  inputRef={ref}
                />
              )}
            />

            <EditorWrapper />

            <Controller
              name="effective"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <FormControlLabel
                  value={value}
                  control={<Checkbox />}
                  label="Hiệu lực"
                />
              )}
            />
            <Controller
              name="see_more"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <FormControlLabel
                  value={value}
                  control={<Checkbox />}
                  label="Xem thêm"
                />
              )}
            />
            <Controller
              name="approve"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <FormControlLabel
                  control={<Checkbox defaultChecked />}
                  label="duyệt"
                  disabled
                />
              )}
            />
            <Controller
              name="date_update"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <TextField value={value} label="Ngày tạo" disabled />
              )}
            />
            <Controller
              name="user_update"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <TextField value={value} label="Người tạo" disabled />
              )}
            />
            <Stack direction="row" spacing={3} sx={{ alignSelf: 'flex-end' }}>
              <Button
                type="submit"
                variant="contained"
                sx={{ maxWidth: 200, alignSelf: 'flex-end' }}
                color="warning"
                disabled={!isDirty || isSubmitting}
              >
                Cập nhật
              </Button>
            </Stack>
          </Stack>
        </form>

        {message && (
          <SnackbarWrapper
            key={message.type}
            open={open}
            handleClose={() => handleClean()}
            color={message.type}
            content={message.content}
          />
        )}
      </div>
    </MainContent>
  );
};
export default memo(editSeo);
