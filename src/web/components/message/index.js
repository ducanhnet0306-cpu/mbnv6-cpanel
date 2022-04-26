import {
  Backdrop,
  Box,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  TextField,
  Select,
  FormControlLabel,
  Checkbox,
  Stack,
  Button,
  FormHelperText
} from '@mui/material';
import { Title } from 'components/common';
import { MainContent } from 'components/layout/common';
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

const defaultSize = 'small';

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
    <MainContent>
      <Box>
        <Title
          name={
            isUpdate ? 'Chỉnh sửa thông báo chung' : 'Thêm mới thông báo chung'
          }
        />
        <br />
        <Backdrop
          open={isUpdate && loading}
          sx={{ zIndex: theme => theme.zIndex.drawer + 1 }}
        >
          <CircularProgress />
        </Backdrop>
        <Paper sx={{ padding: 2 }} style={{ width: 400 }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={2}>
              <FormControl>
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
                        size={defaultSize}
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
              <FormControl>
                <InputLabel id="message_type_id_label">
                  Loại thông báo
                </InputLabel>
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
                      size={defaultSize}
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
                    error={!!errors.target_url}
                    helperText={errors.target_link?.message}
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
              {!isUpdate && (
                <Button
                  style={{ maxHeight: 40 }}
                  variant="contained"
                  disabled={loading}
                  type="Submit"
                  color="warning"
                >
                  Thêm mới
                </Button>
              )}
              {isUpdate && (
                <Button
                  style={{ maxHeight: 40 }}
                  variant="contained"
                  disabled={loading}
                  type="Submit"
                  color="warning"
                >
                  Cập nhật
                </Button>
              )}
              <Button
                style={{ maxHeight: 40 }}
                variant="contained"
                disabled={loading}
                onClick={() => router.back()}
              >
                Quay lại
              </Button>
            </Stack>
          </form>
        </Paper>
      </Box>
    </MainContent>
  );
};

export default Message;
