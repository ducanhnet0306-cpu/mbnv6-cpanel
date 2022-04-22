import {
  Backdrop,
  Box,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  TextField
} from '@mui/material';
import { Title } from 'components/common';
import { MainContent } from 'components/layout/common';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { Controller } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import * as yup from 'yup';
import { messageAction, messageTypeAction } from 'redux/actions';
import { parse } from 'query-string';

const defaultSize = 'small';

const schemaForm = yup
  .object({
    message_types: yup.number(),
    subject: yup.string(),
    target_url: yup.string(),
    is_publish: yup.bool()
  })
  .required();

const defaultInput = {
  message_types: 0,
  subject: '',
  target_url: '',
  is_publish: false
};
const Message = ({ isUpdate }) => {
  const router = useRouter();
  const dispatch = useDispatch();

  const [pageHasLoaded, setPageHasLoaded] = useState(false);
  const [input, setInput] = useState(defaultInput);

  const { messageTypes } = useSelector(state => state.messageType);
  const { values: messageTypeList, isLoaded: messageTypesIsLoaded } =
    messageTypes;

  const { messageById } = useSelector(state => state.message);
  const { value: messageValue, isLoaded: messageIsLoaded } = messageById;

  useEffect(() => {
    if (isUpdate) {
      if (location.hash) {
        let { id } = parse(location.hash, { parseNumbers: true });
        dispatch(messageTypeAction.getMesssage.request(id));
      }
    }
    dispatch(messageTypeAction.getMessageTypes.request());
  }, []);

  useEffect(() => {
    if (messageIsLoaded && messageTypesIsLoaded && !pageHasLoaded) {
      setPageHasLoaded(true);
    }
  }, [messageTypesIsLoaded, messageIsLoaded]);

  useEffect(() => {
    if (pageHasLoaded) {
      if (isUpdate) {
      } else {
        setInput({
          ...defaultInput,
          message_types: messageTypeList[0].id
        });
      }
    }
  }, [pageHasLoaded]);

  const {
    control,
    reset,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors }
  } = useForm({
    defaultValues: {
      ...input
    },
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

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
          open={loading}
          sx={{ zIndex: theme => theme.zIndex.drawer + 1 }}
        >
          <CircularProgress />
        </Backdrop>
        <Paper sx={{ padding: 2 }}>
          {pageHasLoaded && (
            <form onSubmit={onSubmit}>
              <FormControl>
                <InputLabel id="message_types_label">Loại thông báo</InputLabel>
                <Controller
                  name="message_types"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      variant="outlined"
                      labelId="message_types_label"
                      label="Loại thông báo"
                      size={defaultSize}
                      error={!!error.message_types}
                    >
                      {messageTypeList.map(message => (
                        <MenuItem key={message.id} value={message.id}>
                          {message.name}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                />
                {!!error.message_types && (
                  <FormHelperText>
                    {errors.message_types?.message}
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
                name="target_link"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    variant="outlined"
                    label="Link"
                    size={defaultSize}
                    error={!!errors.target_link}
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
            </form>
          )}
        </Paper>
      </Box>
    </MainContent>
  );
};

export default Message;
