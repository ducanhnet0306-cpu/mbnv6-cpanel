import { Button, Stack, TextField } from '@mui/material';
import { memo, useEffect, useMemo, useState, useCallback } from 'react';
import { parse, stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { MainContent } from 'components/layout/common';
import { useRouter } from 'next/router';
import { agentAction } from 'redux/actions';
import { Controller, useForm } from 'react-hook-form';
import { DataTable } from 'components/common';
import { MSG_TYPES } from 'utils';
import {
  RemoveAgentConfirmation,
  AddAgentConfirmation
} from 'components/agents/listing';

const defaultSx = { width: 200 };
const defaultPage = 1;
const defaultLimit = 20;

const formDefaultValues = {
  phone: ''
};

const Agent = () => {
  // Init
  const dispatch = useDispatch();
  const router = useRouter();

  const {
    getAgentSelfChilds: {
      pageCount,
      Items: selfChildItems,
      loading,
      message: selfChildsMessage
    },
    addInvitation: { message: addInvitationMessage },
    deleteAgent: deleteAgentMessage
  } = useSelector(state => state.agent);

  const [curPage, setCurPage] = useState(defaultPage);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);
  const [openConfirmAdd, setOpenConfirmAdd] = useState(false);
  const [id, setId] = useState(null);
  const [phoneNumber, setPhoneNumber] = useState(null);
  const [agentName, setAgentName] = useState(null);

  const { control, handleSubmit, getValues, setValue } = useForm({
    defaultValues: formDefaultValues,
    mode: 'onBlur'
  });

  // Delete message.
  useEffect(() => {
    if (deleteAgentMessage.content) {
      const { content, type } = deleteAgentMessage;
      const onClose = () => dispatch(agentAction.clearDeleteAgentMessage());
      toast(content, { type, onClose });
      if (type === MSG_TYPES.SUCCESS) {
        const data = getValues();
        let page = curPage;
        // Nếu đang là trang cuối (> 1) và chỉ có 1 items, thì lấy data trang trước nó.
        if (page > 1 && page === pageCount && selfChildItems.length === 1) {
          page--;
          setCurPage(page);
        }
        pushRouteAndGetAgents(data, page);
      }
    }
  }, [deleteAgentMessage]);

  const onSubmit = data => {
    // Reset trang đầu tiên.
    setCurPage(defaultPage);
    pushRouteAndGetAgents(data, defaultPage);
  };

  // Lấy params từ hash route.
  useEffect(() => {
    if (location.hash) {
      const data = parse(location.hash, { parseNumbers: true });
      setId(data.parent_id);
      // Reset form values, page.
      setValue('parent_id', data.parent_id);
      setCurPage(data.offset / data.limit + 1);
      pushRouteAndGetAgents(data, defaultPage);
    }
  }, []);

  /** router.push có hash, sau đó dispatch lấy ds. */
  const pushRouteAndGetAgents = (data, page) => {
    data.offset = page > 1 ? (page - 1) * defaultLimit : 0;
    data.limit = defaultLimit;
    filterData(data);
  };

  const filterData = data => {
    dispatch(agentAction.getAgentSelfChilds.request(data));
  };

  // Get data message.
  useEffect(() => {
    if (selfChildsMessage.content) {
      const { content, type } = selfChildsMessage;
      const onClose = () =>
        dispatch(agentAction.clearGetAgentSelfChildsMessage());
      toast(content, { type, onClose });
    }
  }, [selfChildsMessage]);

  // Add Invitation Message.
  useEffect(() => {
    if (addInvitationMessage.content) {
      const { content, type } = addInvitationMessage;
      const onClose = () => dispatch(agentAction.clearAddInvitationMessage());
      toast(content, { type, onClose });
    }
  }, [addInvitationMessage]);

  const pageChangeHandler = (e, page) => {
    setCurPage(page);
    const data = getValues();
    pushRouteAndGetAgents(data, page);
  };

  const onDelete = useCallback((id, phone, agent_name) => {
    setOpenConfirmDelete(true);
    setId(id);
    setPhoneNumber(phone);
    setAgentName(agent_name);
  });

  const onClickHandle = () => {
    setOpenConfirmAdd(true);
  };

  const onConfirmAdd = (id, phone) => {
    setOpenConfirmAdd(false);
    dispatch(agentAction.addInvitation.request({ id, phone }));
  };

  const onConfirmDelete = id => {
    setOpenConfirmDelete(false);
    dispatch(agentAction.deleteAgent.request({ id }));
  };

  const onCancel = () => {
    setOpenConfirmDelete(false);
    setOpenConfirmAdd(false);
    setId(null);
    setPhoneNumber(null);
    setAgentName(null);
  };

  // Render
  const columns = useMemo(
    () => (router, onDelete) =>
      [
        {
          Header: 'STT',
          headerAlign: 'center',
          align: 'center',
          accessor: 'index',
          width: 50
        },
        {
          accessor: 'phone',
          Header: 'Điện thoại',
          width: 150
        },
        {
          Header: 'Tên đại lý',
          accessor: 'agent_name',
          width: 150
        },
        {
          Header: 'Ngày tham gia',
          accessor: 'join_date_display',
          width: 100
        },
        {
          id: 'commands',
          Header: '',
          Cell: cell => {
            const { id, phone, agent_name } = cell.row.original;
            return (
              <Stack direction="row" spacing={2}>
                <Stack spacing={3}>
                  <Button
                    color="warning"
                    size="small"
                    variant="outlined"
                    onClick={e => {
                      e.preventDefault();
                      router.push(
                        {
                          pathname: '/agents/edit',
                          hash: stringify({ id })
                        },
                        null,
                        { shallow: false }
                      );
                    }}
                  >
                    {'Sửa'}
                  </Button>
                </Stack>
                <Button
                  color="primary"
                  variant="outlined"
                  onClick={() => onDelete(id, phone, agent_name)}
                  size="small"
                >
                  {'Xóa'}
                </Button>
              </Stack>
            );
          }
        }
      ],
    []
  );

  const data = { id, phoneNumber, agentName };

  return (
    <>
      <MainContent>
        <div style={{ paddingTop: 15 }}>
          <Stack gap={2} direction="row">
            <Button variant="contained" onClick={() => router.back()}>
              Quay lại
            </Button>
            <h1>Danh sách đại lý cấp con</h1>
          </Stack>
          <br />
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={2}>
              <Stack direction="row" spacing={3}>
                <Controller
                  name="phone"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      placeholder="Nhập số điện thoại"
                      sx={{ width: 200 }}
                    />
                  )}
                />
                <Button variant="contained" type="submit" sx={{ width: 150 }}>
                  Hiển thị
                </Button>
                <Button
                  color="warning"
                  variant="contained"
                  onClick={onClickHandle}
                >
                  Thêm mới
                </Button>
              </Stack>
            </Stack>
          </form>

          <DataTable
            stickyHeader
            columns={columns(router, onDelete)}
            items={selfChildItems}
            limit={defaultLimit}
            loading={loading}
            mode="normal"
            page={curPage}
            pageCount={pageCount}
            onChange={pageChangeHandler}
          />

          <RemoveAgentConfirmation
            title="Xóa đại lý"
            content="Bạn muốn xóa đại lý?"
            open={openConfirmDelete}
            data={data}
            onConfirm={onConfirmDelete}
            onCancel={onCancel}
          />

          <AddAgentConfirmation
            title="Thêm mới"
            data={getValues('parent_id')}
            open={openConfirmAdd}
            onConfirm={onConfirmAdd}
            onCancel={onCancel}
          />
        </div>
      </MainContent>
    </>
  );
};

export default memo(Agent);
