import {
  FormControl,
  InputLabel,
  MenuItem,
  TextField,
  Select,
  FormControlLabel,
  Checkbox,
  Stack,
  FormHelperText
} from '@mui/material';
import { BackdropLoading, CustomButton, Title } from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import * as yup from 'yup';
import { messageAction, messageTypeAction } from 'redux/actions';
import { parse } from 'query-string';
import { yupResolver } from '@hookform/resolvers/yup';
import { websites, MSG_TYPES } from 'utils';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';
import { resources } from 'resources';
import Head from 'next/head';

const defaultSize = 'small';
const defaultSx = { background: 'white' };

const schemaForm = yup
  .object({
    messageTypeHasValue: yup.bool().oneOf([true], 'Lỗi lấy dữ liệu'),
    subject: yup
      .string()
      .required(resources.message.subjectRequired)
      .max(150, resources.message.subjectInvalid),
    target_url: yup.string().max(255, resources.message.linkInvalid)
  })
  .required();

const defaultInput = {
  id: 0,
  site_id: 1,
  message_type_id: '',
  subject: '',
  target_url: '',
  is_publish: false,
  messageTypeHasValue: true
};

const Message = ({ isUpdate }) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const { messageTypes, loading: messageTypeLoading } = useSelector(
    state => state.messageType
  );

  const { messageById, loading, message } = useSelector(state => state.message);

  useEffect(() => {
    if (isUpdate) {
      if (location.hash) {
        let params = parse(location.hash, { parseNumbers: true });
        let { id } = params;
        dispatch(messageAction.getMessage.request({ id }));
      }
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
      dispatch(messageAction.clearMessage());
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

  useEffect(() => {
    if (isUpdate) {
      if (messageById) {
        reset({
          id: messageById.id,
          site_id: messageById.site_id,
          message_type_id: messageById.message_type_id,
          is_publish: messageById.is_publish,
          target_url: messageById.target_url,
          subject: messageById.subject
        });
      }
    }
  }, [messageById]);

  useEffect(() => {
    if (messageTypes.length > 0 && !isUpdate) {
      reset({
        ...defaultInput,
        message_type_id: messageTypes[0].id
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
      dispatch(messageAction.updateMessage.request(data));
    } else {
      dispatch(messageAction.createMessage.request(data));
    }
  };

  return (
    <>
      <Head>
        <Title>
          {isUpdate ? 'Chỉnh sửa thông báo chung' : 'Thêm mới thông báo chung'}
        </Title>
      </Head>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[
              isUpdate
                ? { label: 'Chỉnh sửa thông báo chung' }
                : { label: 'Thêm mới thông báo chung' }
            ]}
          />
        }
      >
        <BackdropLoading loading={isUpdate && loading} />

        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={2} sx={{ maxWidth: 500, mt: 1 }}>
            <FormControl size={defaultSize} sx={defaultSx}>
              <InputLabel id="site_label">Site</InputLabel>
              {websites.length > 0 && (
                <Controller
                  name="site_id"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      variant="outlined"
                      labelId="site_label"
                      label="Site"
                    >
                      {websites.map(website => (
                        <MenuItem key={website.value} value={website.value}>
                          {website.label}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                />
              )}
            </FormControl>
            <FormControl size={defaultSize} sx={defaultSx}>
              <InputLabel id="message_type_id_label">Loại thông báo</InputLabel>
              <Controller
                name="message_type_id"
                control={control}
                render={({ field: { value, onChange } }) => (
                  <Select
                    variant="outlined"
                    labelId="message_type_id_label"
                    label="Loại thông báo"
                    value={messageTypes.length > 0 ? value : ''}
                    onChange={onChange}
                    error={!!errors.messageTypeHasValue}
                  >
                    {messageTypes.map(message => (
                      <MenuItem key={message.id} value={message.id}>
                        {message.name}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />

              {!!errors.messageTypeHasValue && (
                <FormHelperText style={{ color: 'red' }}>
                  {errors.messageTypeHasValue?.message}
                </FormHelperText>
              )}
            </FormControl>
            <Controller
              name="subject"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  variant="outlined"
                  label="Tiêu đề"
                  size={defaultSize}
                  sx={defaultSx}
                  error={!!errors.subject}
                  helperText={errors.subject?.message}
                />
              )}
            />
            <Controller
              name="target_url"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  variant="outlined"
                  label="Link"
                  size={defaultSize}
                  sx={defaultSx}
                  error={!!errors.target_url}
                  helperText={errors.target_url?.message}
                />
              )}
            />
            <Controller
              name="is_publish"
              control={control}
              render={({ field: { onChange, value } }) => (
                <FormControlLabel
                  control={<Checkbox onChange={onChange} checked={value} />}
                  label="Hiển thị"
                />
              )}
            />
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

export default Message;
