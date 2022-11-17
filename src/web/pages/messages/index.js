import { useEffect, useState } from 'react';
import { DateFilterForm } from 'components/common/date-filter';
import {
  FormControl,
  InputLabel,
  Stack,
  Select,
  MenuItem,
  Typography,
  Dialog,
  DialogTitle,
  DialogActions,
  DialogContent
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import {
  CustomButton,
  BackdropLoading,
  SimpleTable,
  Confirmation
} from 'components/common';
import { websites } from 'utils';
import { messageAction, messageTypeAction } from 'redux/actions';
import { parse, stringify } from 'query-string';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { useIsMobile } from 'hooks';
import { Close } from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import FilterButton from 'components/common/filter-button';

const defaultSx = { width: 250 };
const defaultSxFilterInput = { width: 550 };
const defaultLimit = 20;
const defaultSize = 'small';
const defaultSpacing = { xs: 1, sm: 2, md: 2 };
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

const defaultValues = {
  site_id: sites[0].value,
  publish_status: 0,
  message_types: 0,
  date_types: dateTypes[0].value,
  offset: 0,
  limit: defaultLimit
};

const defaultRangeDate = {
  error: false,
  keyDate: 1,
  beginDate: new Date(),
  endDate: new Date()
};

const schema = yup
  .object({
    date_type: yup.string(),
    start_date: yup.string(),
    end_date: yup.string()
  })
  .required();

const Messages = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  const [input, setInput] = useState(defaultValues);
  const [rangeDate, setRangeDate] = useState(undefined);

  const { messages, refesh, loading, message } = useSelector(
    state => state.message
  );
  const { items, page, pageCount, total } = messages;

  const { messageTypes } = useSelector(state => state.messageType);

  const [oldRangeDate, setOldRangeDate] = useState(undefined);

  const [useFilter, setUseFilter] = useState(false);

  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [idToDelete, setIdToDelete] = useState(null);

  const isMobile = useIsMobile();
  // Thông tin advanced filter.
  const [openAdvancedFilter, setOpenAdvancedFilter] = useState(false);
  const [oldFilter, setOldFilter] = useState(null);

  const { control, reset, handleSubmit, setValue, getValues, watch } = useForm({
    defaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  useEffect(() => {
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

      if (keyDate) {
        setRangeDate({
          error: false,
          keyDate: keyDate,
          beginDate: start_date,
          endDate: end_date
        });
      } else {
        setRangeDate(defaultRangeDate);
      }
    } else {
      setInput(defaultValues);
      setRangeDate(defaultRangeDate);
    }

    dispatch(messageTypeAction.getMessageTypes.request());
  }, []);

  useEffect(() => {
    if (refesh) {
      fetchMessages(input, input.offset, input.limit);
    }
  }, [refesh]);

  useEffect(() => {
    if (message.type) {
      let { type, content } = message;
      toast(content, { type });
      dispatch(messageAction.clearMessage());
    }
  }, [message]);

  // columns
  const RenderMessageName = ({ item, messageTypeList }) => {
    if (messageTypeList.length > 0) {
      var name = messageTypeList.find(m => m.id == item.message_type_id)?.name;
      if (name) {
        return <>{name}</>;
      }
    }

    return <></>;
  };

  const renderFunctions = (item, dispatch, onClickEdit) => {
    const { id, is_publish } = item;
    return (
      <Stack direction="row" spacing={2} justifyContent="flex-end">
        <CustomButton
          content="Hiện"
          size="small"
          disabled={is_publish}
          onClick={() =>
            dispatch(
              messageAction.enableMessage.request({ id: id, is_enabled: true })
            )
          }
        />

        <CustomButton
          content="Ẩn"
          size="small"
          disabled={!is_publish}
          onClick={() =>
            dispatch(
              messageAction.enableMessage.request({ id: id, is_enabled: false })
            )
          }
        />

        <CustomButton
          content="Sửa"
          size="small"
          onClick={() => onClickEdit(id)}
        />

        <CustomButton content="Xóa" size="small" onClick={() => onDelete(id)} />
      </Stack>
    );
  };
  const columns = (messageTypeList, dispatch, onClickEdit) => [
    {
      label: 'Stt',
      align: 'center',
      id: 'index',
      minWidth: 10
    },
    {
      label: 'Loại thông báo',
      id: 'message_type_id',
      minWidth: 170,
      render: item => RenderMessageName({ item, messageTypeList })
    },
    {
      label: 'Tiêu đề',
      id: 'subject',
      minWidth: 100
    },
    {
      label: 'Link',
      id: 'target_url',
      minWidth: 100
    },
    {
      label: 'Hiển thị',
      id: 'is_publish',
      type: 'checkbox',
      minWidth: 40
    },
    {
      label: 'Ngày cập nhật',
      id: 'updated',
      minWidth: 40,
      type: 'datetime'
    },
    {
      id: 'actions',
      label: 'Thao tác',
      align: 'right',
      render: item => renderFunctions(item, dispatch, onClickEdit)
    }
  ];

  const fetchMessages = (input, offset, limit) => {
    input.offset = offset;
    input.limit = limit;
    let params = {
      ...input
    };
    if (input.date_types !== 0) {
      params = {
        ...params,
        keyDate: rangeDate.keyDate,
        start_date: rangeDate.beginDate,
        end_date: rangeDate.endDate
      };
    }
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

  const onSubmit = e => {
    e.preventDefault();
    if (!rangeDate.error) {
      handleSubmit(onGetClassifieds)();
    }
  };

  const onClickFind = () => {
    if (input.date_types !== 0 && !rangeDate.error) {
      fetchMessages(input, 0, defaultLimit);
    } else if (input.date_types == 0) {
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

  const onPageChange = page => {
    let offset = page === 1 ? 0 : (page - 1) * defaultLimit;
    fetchMessages(input, offset, defaultLimit);
  };

  const onSelectChange = value => event => {
    setInput({ ...input, [value]: event.target.value });
  };

  // handle filter when open popup
  const handleFilterModal = useDefault => {
    // set default for filters
    if (useDefault) {
      setInput(defaultValues);
      setRangeDate(defaultRangeDate);
    }

    setUseFilter(true);
    if (!useDefault) {
      onClickFind();
      setOpenFilterModal(false);
    }
  };

  const handleCloseModal = () => {
    setOpenFilterModal(false);
    setUseFilter(false);
  };

  const onClickCloseAdvancedFilter = () => {
    reset(oldFilter);
    setRangeDate(oldRangeDate);

    setOldFilter(undefined);
    setOpenAdvancedFilter(false);
  };

  const handleOpenModal = () => {
    setOldRangeDate(rangeDate);
    setOpenFilterModal(true);
  };

  // handle delete
  const onDelete = id => {
    setOpenConfirmation(true);
    setIdToDelete(id);
  };
  const onConfirmDelete = id => {
    setOpenConfirmation(false);
    dispatch(messageAction.deleteMessage.request({ id }));
  };
  const onCancelDelete = () => {
    setOpenConfirmation(false);
    setIdToDelete(null);
  };

  //handle filter
  const resetAdvancedFilter = () => {
    setRangeDate(defaultRangeDate);
    reset({ ...defaultValues });
  };

  const onClickAdvancedFilter = () => {
    setOldFilter(getValues());
    setOldRangeDate(rangeDate);

    setOpenAdvancedFilter(true);
  };

  const applyAdvancedFilter = () => {
    const values = getValues();
    onGetMessages(values);
    setOpenAdvancedFilter(false);
  };

  const onGetMessages = values => {
    fetchMessages(values, 0, defaultLimit);
  };

  const renderAdvancedFilter = () => {
    return (
      <>
        <Stack
          spacing={{ xs: 1, sm: 2, md: 2 }}
          alignItems="center"
          justifyContent="center"
          marginTop={1}
        >
          <FormControl
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
          >
            <InputLabel id="site_label">Site</InputLabel>
            <Select
              labelId="site_label"
              label="Site"
              value={input.site_id}
              onChange={onSelectChange('site_id')}
            >
              {sites.map(option => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
          >
            <InputLabel id="date_types_label">Loại ngày</InputLabel>
            <Select
              labelId="message_types_label"
              label="Loại ngày"
              value={input.date_types}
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
              width={!isMobile ? defaultSxFilterInput.width : defaultSx.width}
              spacing={{ xs: 1, sm: 2, md: 2 }}
              direction="column"
              size={defaultSize}
              value={rangeDate}
              onChange={setRangeDate}
            />
          )}
        </Stack>

        <Stack
          direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
          spacing={{ xs: 1, sm: 2, md: 2 }}
          alignItems="center"
          mt={defaultSpacing}
        >
          <Stack direction="row" spacing={1}>
            <CustomButton
              content="Xóa bộ lọc"
              hidden={!isMobile}
              onClick={() => handleFilterModal(true)}
            />
            <CustomButton
              content="Áp dụng"
              hidden={!isMobile}
              onClick={() => {
                handleFilterModal(false);
              }}
            />
          </Stack>
        </Stack>
      </>
    );
  };

  return (
    <>
      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Danh sách thông báo chung' }]} />
        }
      >
        <BackdropLoading loading={loading} />

        <Box fullWidth>
          <Stack>
            <Dialog
              open={openAdvancedFilter}
              onClose={onClickCloseAdvancedFilter}
              fullWidth={isMobile ? false : true}
              fullScreen={isMobile ? true : false}
              scroll="body"
            >
              <Stack p="0 16px 0 16px">
                <DialogTitle sx={{ padding: '8px 16px' }}>
                  <Stack
                    spacing={2}
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    {isMobile ? (
                      <ArrowBackIosIcon
                        onClick={onClickCloseAdvancedFilter}
                        sx={{ cursor: 'pointer' }}
                      />
                    ) : (
                      <div></div>
                    )}
                    <Typography
                      variant="h6"
                      sx={{ padding: '6px 8px' }}
                      fontWeight="bold"
                    >
                      Bộ lọc
                    </Typography>

                    <Typography
                      component="span"
                      onClick={resetAdvancedFilter}
                      variant="subtitle1"
                      fontSize="16px"
                      sx={{
                        color: '#ff641e',
                        cursor: 'pointer'
                      }}
                    >
                      Xóa bộ lọc
                    </Typography>
                  </Stack>
                </DialogTitle>

                <DialogContent sx={{ maxHeight: 450 }}>
                  {renderAdvancedFilter()}
                </DialogContent>

                <DialogActions sx={{ justifyContent: 'center' }}>
                  <CustomButton
                    content="Áp dụng"
                    width={
                      !isMobile ? defaultSxFilterInput.width : defaultSx.width
                    }
                    onClick={applyAdvancedFilter}
                    sx={{ borderRadius: '24px' }}
                  />
                </DialogActions>
              </Stack>
            </Dialog>
            <Stack
              direction={{ xs: 'row', sm: 'row' }}
              spacing={defaultSpacing}
              alignItems="center"
            >
              {!isMobile && <FilterButton onClick={onClickAdvancedFilter} />}
              <FormControl sx={defaultSx} size={defaultSize}>
                <InputLabel id="publish_status_label">Trạng thái</InputLabel>
                <Select
                  labelId="publish_status_label"
                  label="Trạng thái"
                  value={input.publish_status}
                  onChange={onSelectChange('publish_status')}
                >
                  {status.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl sx={defaultSx} size={defaultSize}>
                <InputLabel id="message_types_label">Loại thông báo</InputLabel>
                <Select
                  labelId="message_types_label"
                  label="Loại thông báo"
                  value={messageTypes.length > 0 ? input.message_types : 0}
                  onChange={onSelectChange('message_types')}
                >
                  <MenuItem key={0} value={0}>
                    Tất cả
                  </MenuItem>
                  {messageTypes.map(messageType => (
                    <MenuItem key={messageType.id} value={messageType.id}>
                      {messageType.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <CustomButton
                content="Tìm kiếm"
                theme="buttonSearchSm"
                onClick={onClickFind}
                disabled={loading}
                showOnlyStartIcon={isMobile}
              />
              <CustomButton
                content="Thêm mới"
                theme="buttonCreateSm"
                onClick={onClickAdd}
                disabled={loading}
                sx={{ mb: '10px' }}
              />
              <CustomButton
                content="Bộ lọc"
                theme="buttonFilterSm"
                hidden={!isMobile}
                onClick={() => handleOpenModal()}
                showOnlyStartIcon={isMobile}
              />
            </Stack>
          </Stack>
        </Box>
      </Page>

      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -14, overflow: 'visible' }}
      >
        <SimpleTable
          columns={columns(messageTypes, dispatch, onClickEdit)}
          rows={items}
          page={page}
          count={pageCount}
          onPageChange={onPageChange}
          total={total}
        />
      </Box>

      {/* Confirmations */}
      <Confirmation
        title="Xác nhận xóa"
        content="Bạn chắc chắn muốn xóa chứ?"
        open={openConfirmation}
        data={idToDelete}
        onConfirm={onConfirmDelete}
        onCancel={onCancelDelete}
      />
    </>
  );
};

export default Messages;
