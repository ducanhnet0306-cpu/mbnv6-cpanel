import {
  FormControl,
  InputLabel,
  TextField,
  Stack,
  FormHelperText
} from '@mui/material';
import {
  BackdropLoading,
  CustomButton,
  MultiSelect,
  Title
} from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import * as yup from 'yup';
import { messageGroupAction, messageTypeAction } from 'redux/actions';
import { yupResolver } from '@hookform/resolvers/yup';
import { websites, MSG_TYPES } from 'utils';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';
import Head from 'next/head';

const defaultSize = 'small';
const defaultSx = { background: 'white' };

const schemaForm = yup
  .object({
    code: yup.string().required('Thiếu thông tin mã'),
    name: yup.string().required('Thiếu thông tin tên nhóm')
  })
  .required();

const defaultInput = {
  code: '',
  name: '',
  message_type_ids: []
};

const MessageGroup = ({ isUpdate }) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const { messageTypes, loading: messageTypeLoading } = useSelector(
    state => state.messageType
  );

  const { loading, message } = useSelector(state => state.messageGroup);

  useEffect(() => {
    if (isUpdate) {
    } else {
      reset({
        ...defaultInput
      });
    }

    dispatch(messageTypeAction.getMessageTypes.request());
  }, []);

  useEffect(() => {
    if (message.type) {
      let { type, content } = message;
      toast(content, { type });
      dispatch(messageGroupAction.cleanMessage());
      if (type == MSG_TYPES.SUCCESS) {
        setTimeout(() => {
          router.back();
        }, 10);
      }
    }
  }, [message]);

  useEffect(() => {
    if (!messageTypeLoading && messageTypes.length == 0) {
      setValue('messageTypeHasValue', false);
    }
  }, [messageTypeLoading]);

  // USE FOR UPDATE
  // useEffect(() => {
  //   if (isUpdate) {

  //   }
  // }, [messageById]);

  useEffect(() => {
    if (messageTypes.length > 0 && !isUpdate) {
      reset({
        ...defaultInput
      });
    }
  }, [messageTypes]);

  const {
    control,
    reset,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm({
    defaultValues: {
      ...defaultInput
    },
    resolver: yupResolver(schemaForm),
    mode: 'onBlur'
  });

  const onSubmit = data => {
    if (isUpdate) {
    } else {
      dispatch(messageGroupAction.createMessageGroup.request(data));
      reset({
        ...defaultInput
      });
    }
  };

  return (
    <>
      <Head>
        <Title>
          {isUpdate ? 'Chỉnh sửa nhóm thông báo' : 'Thêm mới nhóm thông báo'}
        </Title>
      </Head>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[
              isUpdate
                ? { label: 'Chỉnh sửa nhóm thông báo' }
                : { label: 'Thêm mới nhóm thông báo' }
            ]}
          />
        }
      >
        <BackdropLoading loading={isUpdate && loading} />

        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={2} sx={{ maxWidth: 500, mt: 1 }}>
            <Controller
              name="code"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  variant="outlined"
                  label="Mã nhóm"
                  size={defaultSize}
                  sx={defaultSx}
                  error={!!errors.code}
                  helperText={errors.code?.message}
                />
              )}
            />
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  variant="outlined"
                  label="Tên nhóm"
                  size={defaultSize}
                  sx={defaultSx}
                  error={!!errors.name}
                  helperText={errors.name?.message}
                />
              )}
            />

            <FormControl fullWidth sx={defaultSx} size={defaultSize}>
              <InputLabel id="message_type_ids_label">
                Loại thông báo
              </InputLabel>
              <Controller
                name="message_type_ids"
                control={control}
                render={({ field }) => (
                  <MultiSelect
                    {...field}
                    labelId="message_type_ids_label"
                    label="Loại thông báo"
                    data={messageTypes}
                  />
                )}
              />
            </FormControl>

            <Stack direction="row" justifyContent="space-between" spacing={1}>
              {!isUpdate ? (
                <CustomButton
                  content="Thêm mới"
                  theme="buttonCreateSm"
                  disabled={loading}
                  type="Submit"
                />
              ) : (
                <CustomButton
                  content="Cập nhật"
                  theme="buttonUpdateSm"
                  disabled={loading}
                  type="Submit"
                />
              )}
              <CustomButton
                content="Quay lại"
                theme="buttonBackSm"
                disabled={loading}
                onClick={() => router.back()}
              />
            </Stack>
          </Stack>
        </form>
      </Page>
    </>
  );
};

export default MessageGroup;
