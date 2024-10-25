import { FormControl, Stack, TextField } from '@mui/material';
import {
  Confirmation,
  SelectFilter,
  SimpleTable,
  BackdropLoading,
  CustomButton
} from 'components/common';
import { Controller, useForm } from 'react-hook-form';
import { MSG_TYPES, parseHashLocation } from 'utils';
import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { rewardAction } from 'redux/actions';
import { toast } from 'react-toastify';
import { stringify } from 'query-string';
import Head from 'next/head';
import {
  Box,
  BreadCrumb,
  ButtonFilterWrapper,
  EachRowFilterWrapper,
  Page
} from 'components/layout/common';
import { useIsMobile } from 'hooks';

const defaultSpacing = 2;
const defaultSx = { width: 300 };
const defaultSize = 'small';
const defaultLimit = 20;
const defaultPage = 1;
const BC_data = [{ label: 'Danh sách chương trình khuyến mãi' }];

const SiteIds = [
  { label: 'Muaban.net', value: 1 },
  { label: 'Mogi.vn', value: 2 },
  { label: 'Vieclam.net', value: 3 }
];
const Statuses = [
  { label: 'Tất cả', value: 0 },
  { label: 'Không hiển thị', value: 2 },
  { label: 'Hiển thị', value: 1 }
];

const formDefaultValues = {
  site_id: SiteIds[0].value,
  name: '',
  status: Statuses[0].value
};

const Rewards = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const isMobile = useIsMobile();

  const {
    getRewards: {
      pageCount,
      rewards,
      loading: getRewardLoading,
      message: getRewardsMessage,
      total
    },
    deleteReward,
    publishReward
  } = useSelector(state => state.reward);

  const { control, handleSubmit, getValues, reset, setValue, watch } = useForm({
    defaultValues: formDefaultValues,
    mode: 'onBlur'
  });

  const [curPage, setCurPage] = useState(defaultPage);
  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [idToDelete, setIdToDelete] = useState(null);

  useEffect(() => {
    if (location.hash) {
      let params = parseHashLocation(location.hash, ['name']);
      reset(params);
      filterRewards(params);
    }
  }, []);

  useEffect(() => {
    return () => dispatch(rewardAction.clearAllGetRewards());
  }, []);

  useEffect(() => {
    const { content, type } = publishReward.message;

    if (content) {
      toast(content, { type });
    }

    // Fetch lại data.
    if (type === MSG_TYPES.SUCCESS) {
      const data = getValues();
      pushRouteAndGetRewards(data, curPage);
    }
  }, [publishReward]);

  // Delete message.
  useEffect(() => {
    const { content, type } = deleteReward.message;

    if (content) {
      toast(content, { type });
    }

    if (type === MSG_TYPES.SUCCESS) {
      const data = getValues();
      let page = curPage;
      if (page > 1 && page === pageCount && rewards.length === 1) {
        page--;
        setCurPage(page);
      }
      pushRouteAndGetRewards(data, page);
    }
  }, [deleteReward]);

  useEffect(() => {
    if (getRewardsMessage.content) {
      const { content, type } = getRewardsMessage;
      toast(content, { type });
    }
  }, [getRewardsMessage]);

  const onPublish = useCallback(
    (id, publish) =>
      dispatch(rewardAction.publishReward.request({ id, enabled: publish })),
    []
  );

  const onDelete = useCallback(id => {
    setOpenConfirmation(true);
    setIdToDelete(id);
  }, []);

  const onConfirmDelete = id => {
    setOpenConfirmation(false);
    dispatch(rewardAction.deleteReward.request({ id }));
  };

  const onCancelDelete = () => {
    setOpenConfirmation(false);
    setIdToDelete(null);
  };

  const onSubmit = data => {
    setCurPage(defaultPage);
    pushRouteAndGetRewards(data, defaultPage);
  };

  // Dispatch get rewards.
  const filterRewards = data => {
    dispatch(rewardAction.getRewards.request(data));
  };

  const pushRouteAndGetRewards = (data, page) => {
    data.offset = (page - 1) * defaultLimit;
    data.limit = defaultLimit;
    router.push({ pathname: '/rewards', hash: stringify(data) }, undefined, {
      shallow: true
    });
    filterRewards(data);
  };

  const pageChangeHandler = page => {
    setCurPage(page);
    const data = getValues();
    pushRouteAndGetRewards(data, page);
  };

  const columns = [
    { label: 'STT', id: 'index', align: 'center', minWidth: 30 },
    { label: 'Tên', id: 'name', minWidth: 70 },
    { label: 'Tên quy tắc', id: 'rule_name', minWidth: 170 },
    {
      label: 'Hiệu lực',
      id: 'publish',
      type: 'checkbox',
      minWidth: 100,
      align: 'center'
    },
    { label: 'Ngày bắt đầu', id: 'start_date', type: 'datetime', minWidth: 70 },
    { label: 'Ngày kết thúc', id: 'end_date', type: 'datetime', minWidth: 70 },
    {
      id: 'commands',
      label: 'Thao tác',
      align: 'right',
      render: (row, index) => {
        const { id, publish } = row;
        return (
          <Stack
            spacing={defaultSpacing}
            direction="row"
            justifyContent="flex-end"
          >
            <CustomButton
              content={publish ? 'Ẩn' : 'Hiển thị'}
              onClick={() => onPublish(id, !publish)}
            />

            <CustomButton
              content="Sửa"
              onClick={e => {
                e.preventDefault();
                router.push(
                  { pathname: '/rewards/edit', hash: stringify({ id }) },
                  null,
                  { shallow: true }
                );
              }}
            />

            <CustomButton content="Xoá" onClick={() => onDelete(id)} />
          </Stack>
        );
      }
    }
  ];

  const getLoading = () => {
    return getRewardLoading || publishReward.loading || deleteReward.loading;
  };

  return (
    <>
      <Head>
        <title>Danh sách chương trình khuyến mãi</title>
      </Head>

      <BackdropLoading loading={getLoading()} />

      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <CustomButton
          theme="buttonCreateSm"
          content="Thêm mới"
          sx={{ mb: '10px' }}
          onClick={() => {
            let site_id = getValues('site_id');
            router.push({
              pathname: '/rewards/add',
              hash: stringify({ site_id: site_id })
            });
          }}
        />

        <Box fullWidth>
          <form onSubmit={handleSubmit(onSubmit)}>
            <EachRowFilterWrapper isMobile={isMobile}>
              <SelectFilter
                sx={defaultSx}
                size={defaultSize}
                dataSource={SiteIds}
                label="Website"
                onChange={v => setValue('site_id', v)}
                value={watch('site_id')}
              />

              <FormControl sx={defaultSx}>
                <Controller
                  name="name"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Tên chương trình"
                      variant="outlined"
                      size={defaultSize}
                    />
                  )}
                />
              </FormControl>

              <SelectFilter
                sx={defaultSx}
                size={defaultSize}
                dataSource={Statuses}
                label="Trạng thái"
                onChange={v => setValue('status', v)}
                value={watch('status')}
              />

              <ButtonFilterWrapper>
                <CustomButton
                  type="submit"
                  content="Tìm kiếm"
                  theme="buttonSearchSm"
                  showOnlyStartIcon={isMobile}
                />
              </ButtonFilterWrapper>
            </EachRowFilterWrapper>
          </form>
        </Box>

        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, overflow: 'visible' }}
        >
          <SimpleTable
            columns={columns}
            rows={rewards}
            limit={defaultLimit}
            count={pageCount}
            page={curPage}
            onPageChange={pageChangeHandler}
            total={total}
          />
        </Box>
      </Page>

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

export default Rewards;
