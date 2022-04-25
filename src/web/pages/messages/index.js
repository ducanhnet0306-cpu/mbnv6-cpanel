import { useEffect, useState } from 'react';
import { DateFilterForm } from 'components/common/date-filter';
import {
  FormControl,
  InputLabel,
  Stack,
  Select,
  Box,
  Backdrop,
  CircularProgress,
  Paper,
  Button,
  MenuItem
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { MainContent } from 'components/layout/common';
import { RenderDate, Title, DataTable } from 'components/common';
import { websites } from 'utils';
import { defaultDateFormat, formatDateTime } from 'utils';
import { RenderIsActive } from 'components/common';
import { messageAction, messageTypeAction } from 'redux/actions';
import { parse, stringify } from 'query-string';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';

const defaultWidth = { width: 200 };
const defaultLimit = 20;
const defaultSize = 'small';
const sites = [
  {
    value: 0,
    label: 'Tất cả'
  },
  ...websites
];

const status = [
  {
    value: 0,
    label: 'Tất cả'
  },
  {
    value: 1,
    label: 'Hiện'
  },
  {
    value: 2,
    label: 'Ẩn'
  }
];

const dateTypes = [
  {
    value: 0,
    label: 'Tất cả'
  },
  {
    value: 1,
    label: 'Ngày tạo'
  },
  {
    value: 2,
    label: 'Ngày cập nhật'
  },
  {
    value: 3,
    label: 'Ngày hết hạn'
  }
];

const RenderMessageName = ({ cell, messageTypeList }) => {
  if (messageTypeList.length > 0) {
    var name = messageTypeList.find(m => m.id == cell.value)?.name;
    if (name) {
      return <>{name}</>;
    }
  }

  return <></>;
};

const renderFunctions = (cell, dispatch, onClickEdit) => {
  const { id, is_publish } = cell.row.values;
  return (
    <Stack direction="row" spacing={2}>
      <Button
        color="primary"
        size="small"
        variant="contained"
        disabled={is_publish}
        onClick={() =>
          dispatch(
            messageAction.enableMessage.request({ id: id, is_enabled: true })
          )
        }
      >
        Hiện
      </Button>
      <Button
        color="primary"
        size="small"
        variant="contained"
        disabled={!is_publish}
        onClick={() =>
          dispatch(
            messageAction.enableMessage.request({ id: id, is_enabled: false })
          )
        }
      >
        Ẩn
      </Button>
      <Button
        color="warning"
        size="small"
        variant="contained"
        onClick={() => onClickEdit(id)}
      >
        Sửa
      </Button>
      <Button
        color="error"
        size="small"
        variant="contained"
        onClick={() => dispatch(messageAction.deleteMessage.request({ id }))}
      >
        Xóa
      </Button>
    </Stack>
  );
};
const columns = (messageTypeList, dispatch, onClickEdit) => [
  {
    Header: 'Stt',
    headerAlign: 'center',
    align: 'center',
    accessor: 'index',
    width: 10
  },
  {
    accessor: 'id'
  },
  {
    Header: 'Loại thông báo',
    accessor: 'message_type_id',
    width: 70,
    Cell: ({ cell }) => RenderMessageName({ cell, messageTypeList })
  },
  {
    Header: 'Tiêu đề',
    accessor: 'subject',
    width: 70
  },
  {
    Header: 'Link',
    accessor: 'target_url',
    width: 70
  },
  {
    Header: 'Hiển thị',
    accessor: 'is_publish',
    Cell: RenderIsActive,
    width: 70
  },
  {
    Header: 'Ngày cập nhật',
    accessor: 'updated',
    width: 70,
    Cell: ({ cell }) => RenderDate({ cell, dateFormat: defaultDateFormat })
  },
  {
    id: 'actions',
    width: '30%',
    Cell: cell => renderFunctions(cell, dispatch, onClickEdit)
  }
];

const defaultInput = {
  site_id: 0,
  publish_status: 0,
  message_types: 0,
  date_types: 0,
  offset: 0,
  limit: defaultLimit
};

const defaultRangeDate = {
  error: false,
  keyDate: 1,
  beginDate: formatDateTime(new Date(), 'yyyy-MM-dd'),
  endDate: formatDateTime(new Date(), 'yyyy-MM-dd')
};

const Messages = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  const [input, setInput] = useState(defaultInput);
  const [rangeDate, setRangeDate] = useState(undefined);
  const [pageHasLoaded, setPageHasLoaded] = useState(false);

  const { messages, refesh, loading, message } = useSelector(
    state => state.message
  );
  const { items, page, pageCount } = messages;

  const { messageTypes } = useSelector(state => state.messageType);
  const { values: messageTypeList, isLoaded: messageTypesIsLoaded } =
    messageTypes;

  useEffect(() => {
    dispatch(messageTypeAction.getMessageTypes.request());
    return () => {
      dispatch(messageAction.clearDataMessageById());
      dispatch(messageTypeAction.clearData());
    };
  }, []);

  useEffect(() => {
    if (refesh) {
      fetchMessages(input, input.offset, input.limit);
    }
  }, [refesh]);

  useEffect(() => {
    console.log(messageTypesIsLoaded);
    if (messageTypesIsLoaded && !pageHasLoaded) {
      setPageHasLoaded(true);
    }
  }, [messageTypesIsLoaded]);

  useEffect(() => {
    if (pageHasLoaded) {
      if (location.hash) {
        let params = parse(location.hash, { parseNumbers: true });
        let {
          site_id,
          publish_status,
          message_types,
          date_types,
          keyDate,
          start_date,
          end_date,
          offset,
          limit
        } = params;
        setInput({
          site_id: site_id,
          publish_status: publish_status,
          message_types: message_types,
          date_types: date_types,
          offset: offset,
          limit: limit
        });

        setRangeDate({
          error: false,
          keyDate: keyDate,
          beginDate: start_date,
          endDate: end_date
        });
      } else {
        setInput(defaultInput);
        setRangeDate(defaultRangeDate);
      }
    }
  }, [pageHasLoaded]);

  useEffect(() => {
    if (message.type) {
      let { type, content } = message;
      toast(content, { type });
      dispatch(messageAction.clearMessage());
    }
  }, [message]);

  const fetchMessages = (input, offset, limit) => {
    input.offset = offset;
    input.limit = limit;
    let params = {
      ...input,
      keyDate: rangeDate.keyDate,
      start_date: rangeDate.beginDate,
      end_date: rangeDate.endDate
    };
    router.push(
      {
        pathname: '/messages',
        hash: stringify(params)
      },
      null,
      { shallow: true }
    );
    dispatch(messageAction.getMessages.request(params));
  };

  const onClickFind = () => {
    if (!rangeDate.error) {
      fetchMessages(input, 0, defaultLimit);
    }
  };

  const onClickEdit = id => {
    router.push({
      pathname: 'messages/edit',
      hash: stringify({ id })
    });
  };

  const onClickAdd = () => {
    router.push({
      pathname: 'messages/add'
    });
  };

  const onPageChange = (e, page) => {
    let offset = page === 1 ? 0 : (page - 1) * defaultLimit;
    fetchMessages(input, offset, defaultLimit);
  };

  const onSelectChange = value => event => {
    setInput({ ...input, [value]: event.target.value });
  };

  return (
    <MainContent>
      <Box>
        <Title name="Danh sách thông báo chung" />
        <Backdrop
          open={loading || !pageHasLoaded}
          sx={{ zIndex: theme => theme.zIndex.drawer + 1 }}
        >
          <CircularProgress />
        </Backdrop>
      </Box>
      <Paper sx={{ padding: 2 }}>
        {pageHasLoaded && (
          <Stack spacing={2}>
            <Stack direction="row" spacing={2}>
              <FormControl>
                <InputLabel id="site_label">Site</InputLabel>
                <Select
                  labelId="site_label"
                  label="Site"
                  value={input.site_id}
                  sx={defaultWidth}
                  size={defaultSize}
                  onChange={onSelectChange('site_id')}
                >
                  {sites.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl>
                <InputLabel id="publish_status_label">Trạng thái</InputLabel>
                <Select
                  labelId="publish_status_label"
                  label="Trạng thái"
                  value={input.publish_status}
                  sx={defaultWidth}
                  size={defaultSize}
                  onChange={onSelectChange('publish_status')}
                >
                  {status.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl>
                <InputLabel id="message_types_label">Loại thông báo</InputLabel>
                <Select
                  labelId="message_types_label"
                  label="Loại thông báo"
                  value={input.message_types}
                  sx={defaultWidth}
                  size={defaultSize}
                  onChange={onSelectChange('message_types')}
                >
                  <MenuItem key={0} value={0}>
                    Tất cả
                  </MenuItem>
                  {messageTypeList.map(messageType => (
                    <MenuItem key={messageType.id} value={messageType.id}>
                      {messageType.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>
            <Stack direction="row" spacing={2}>
              <FormControl>
                <InputLabel id="date_types_label">Loại ngày</InputLabel>
                <Select
                  labelId="message_types_label"
                  label="Loại ngày"
                  value={input.date_types}
                  sx={defaultWidth}
                  size={defaultSize}
                  onChange={onSelectChange('date_types')}
                >
                  {dateTypes.map(messageType => (
                    <MenuItem key={messageType.value} value={messageType.value}>
                      {messageType.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              {rangeDate !== undefined && (
                <DateFilterForm
                  width={200}
                  spacing={2}
                  direction="row"
                  size={defaultSize}
                  value={rangeDate}
                  onChange={setRangeDate}
                />
              )}
              <Button
                style={{ width: 150, maxHeight: 40 }}
                variant="contained"
                onClick={onClickFind}
                disabled={loading}
              >
                Tìm kiếm
              </Button>
              <Button
                style={{ width: 150, maxHeight: 40 }}
                variant="contained"
                onClick={onClickAdd}
                disabled={loading}
              >
                Thêm mới
              </Button>
            </Stack>
          </Stack>
        )}
      </Paper>
      <DataTable
        stickyHeader
        columns={columns(messageTypeList, dispatch, onClickEdit)}
        items={items}
        limit={defaultLimit}
        mode="normal"
        page={page}
        pageCount={pageCount}
        onChange={onPageChange}
      />
    </MainContent>
  );
};

export default Messages;
