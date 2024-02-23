import { Button, Stack, TextField } from '@mui/material';
import { memo, useEffect, useMemo, useState, useCallback } from 'react';
import { parse, stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useRouter } from 'next/router';
import { agentAction } from 'redux/actions';
import { Controller, useForm } from 'react-hook-form';
import { BackdropLoading, CustomButton, SimpleTable } from 'components/common';
import { FilterKeys, MSG_TYPES } from 'utils';
import {
  RemoveAgentConfirmation,
  AddAgentConfirmation
} from 'components/agents/listing';
import Head from 'next/head';

const BC_data = [{ label: 'Danh sách đại lý cấp con' }];

const defaultSx = { width: 200 };
const defaultPage = 1;
const defaultLimit = 20;

const formDefaultValues = {
  phone: '',
  offset: 0,
  limit: defaultLimit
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
      total,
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

  const { control, handleSubmit, getValues, setValue, watch } = useForm({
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
        let page = 1 + Math.floor(data.offset / defaultLimit);
        // Nếu đang là trang chỉ có 1 items, thì lấy data trang trước nó.
        if (page > 1 && selfChildItems.length === 1) {
          page--;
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
    const dataFilter = JSON.parse(localStorage.getItem(FilterKeys.Leads));
    const data = parse(location.hash, { parseNumbers: true });
    if (dataFilter) {
      const dataFilter = parse(location.hash, { parseNumbers: true });

      setId(data.parent_id);
      // Reset form values, page.
      setValue('parent_id', data.parent_id);
      let page = 1 + Math.floor(data.offset / defaultLimit);
      setValue('offset', dataFilter.offset);
      setCurPage(dataFilter.offset / dataFilter.limit + 1);
      pushRouteAndGetAgents(dataFilter, page);
    } else {
      setId(data.parent_id);
      setValue('parent_id', data.parent_id);
      pushRouteAndGetAgents(dataFilter, 0);
    }
  }, []);

  /** router.push có hash, sau đó dispatch lấy ds. */
  const pushRouteAndGetAgents = (data, page) => {
    data.offset = page > 1 ? (page - 1) * defaultLimit : 0;
    data.limit = defaultLimit;
    setValue('offset', data.offset);
    filterData(data);
  };

  const filterData = data => {
    dispatch(agentAction.getAgentSelfChilds.request(data));
    localStorage.setItem(FilterKeys.AgentMembers, JSON.stringify(data));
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

  const handlePageChange = () => {
    const data = getValues();
    return v => {
      pushRouteAndGetAgents({ ...data, offset: (v - 1) * defaultLimit }, v);
    };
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
          label: 'STT',
          headerAlign: 'center',
          align: 'center',
          id: 'index',
          minWidth: 50
        },
        {
          id: 'phone',
          label: 'Điện thoại',
          minWidth: 150
        },
        {
          label: 'Tên đại lý',
          id: 'agent_name',
          minWidth: 150
        },
        {
          label: 'Ngày tham gia',
          id: 'join_date_display',
          minWidth: 100
        },
        {
          id: 'commands',
          label: '',
          render: item => {
            const { id, phone, agent_name } = item;
            return (
              <Stack direction="row" spacing={2}>
                <Stack spacing={3}>
                  <CustomButton
                    content="Sửa"
                    size="small"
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
                  />
                </Stack>
                <CustomButton
                  content="Xóa"
                  onClick={() => onDelete(id, phone, agent_name)}
                  size="small"
                />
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
      <Head>
        <title>Danh sách đại lý cấp con</title>
      </Head>

      <BackdropLoading loading={loading} />
      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <Stack gap={2} direction="row" mb={1}>
          <CustomButton
            content="Quay lại"
            theme="buttonBackSm"
            onClick={() => router.back()}
          />
          <CustomButton
            content="Thêm mới"
            theme="buttonCreateSm"
            onClick={onClickHandle}
          />
        </Stack>

        <Box fullWidth>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Controller
                name="phone"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    placeholder="Nhập số điện thoại"
                    size="small"
                  />
                )}
              />
              <CustomButton
                type="submit"
                content="Tìm kiếm"
                theme="buttonSearchSm"
              />
            </Stack>
          </form>
        </Box>

        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, overflow: 'visible' }}
        >
          <SimpleTable
            columns={columns(router, onDelete)}
            rows={selfChildItems}
            page={1 + Math.floor(watch('offset') / defaultLimit)}
            count={Math.ceil(total / defaultLimit)}
            total={total}
            onPageChange={handlePageChange()}
          />
        </Box>
      </Page>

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
    </>
  );
};

export default memo(Agent);
