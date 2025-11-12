import { useCallback, useEffect, useState } from 'react';
import { Stack, TextField } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { stringify } from 'query-string';
import {
  Box,
  BreadCrumb,
  ButtonFilterWrapper,
  EachRowFilterWrapper,
  Page
} from 'components/layout/common';
import { rewardRuleAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import {
  BackdropLoading,
  Confirmation,
  CustomButton,
  SelectFilter,
  SimpleTable
} from 'components/common';
import {
  Statuses,
  websitesV3,
  parseHashLocation,
  MSG_TYPES,
  CellTypes
} from 'utils';
import Head from 'next/head';
import { useIsMobile } from 'hooks';
import { Controller, useForm } from 'react-hook-form';

const defaultSpacing = 2;
const defaultSx = { width: 250 };
const defaultSize = 'small';
const defaultLimit = 20;
const defaultPage = 1;
const BC_data = [{ label: 'Danh sách quy tắc khuyến mãi' }];

const formDefaultValues = {
  name: '',
  site_id: websitesV3[0].value,
  status: 1
};

const RewardRules = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

  const {
    getRewardRules: {
      loading: getListLoading,
      rewardRules,
      pageCount,
      message: getListMessage,
      total
    },
    deleteRewardRule,
    setDisplayRewardRule
  } = useSelector(state => state.rewardRule);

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
      filterRewardRules(params);
    }
  }, []);

  useEffect(() => {
    return () => dispatch(rewardRuleAction.clearAllGetRewardRules());
  }, []);

  // Delete message.
  useEffect(() => {
    const { content, type } = deleteRewardRule.message;

    if (content) {
      toast(content, { type });
    }

    if (type === MSG_TYPES.SUCCESS) {
      const data = getValues();
      let page = curPage;
      if (page > 1 && page === pageCount && rewardRules.length === 1) {
        page--;
        setCurPage(page);
      }
      pushRouteAndGetRewardRules(data, page);
    }
  }, [deleteRewardRule]);

  // Toggle status message.
  useEffect(() => {
    const { content, type } = setDisplayRewardRule.message;

    if (content) {
      toast(content, { type });
    }

    // Fetch lại data.
    if (type === MSG_TYPES.SUCCESS) {
      const data = getValues();
      pushRouteAndGetRewardRules(data, curPage);
    }
  }, [setDisplayRewardRule]);

  useEffect(() => {
    const { content, type } = getListMessage;
    if (content) {
      toast(content, { type });
    }
  }, [getListMessage]);

  const onSetDisplay = useCallback(
    (id, publish) =>
      dispatch(
        rewardRuleAction.setDisplayRewardRule.request({
          id,
          is_enabled: publish
        })
      ),
    []
  );

  const onDelete = useCallback(id => {
    setOpenConfirmation(true);
    setIdToDelete(id);
  }, []);

  const onConfirmDelete = id => {
    setOpenConfirmation(false);
    dispatch(rewardRuleAction.deleteRewardRule.request({ id }));
  };

  const onCancelDelete = () => {
    setOpenConfirmation(false);
    setIdToDelete(null);
  };

  // Dispatch get reward rules.
  const filterRewardRules = data => {
    const keyword = data.name.trim();
    dispatch(
      rewardRuleAction.getRewardRules.request({ ...data, name: keyword })
    );
  };

  const pushRouteAndGetRewardRules = (data, page) => {
    data.offset = (page - 1) * defaultLimit;
    data.limit = defaultLimit;
    router.push(
      {
        pathname: '/reward-rules',
        hash: stringify({ ...data, name: data.name.trim() })
      },
      undefined,
      { shallow: true }
    );
    filterRewardRules(data);
  };

  const pageChangeHandler = page => {
    setCurPage(page);
    const data = getValues();
    pushRouteAndGetRewardRules(data, page);
  };

  const onSubmit = data => {
    setCurPage(defaultPage);
    pushRouteAndGetRewardRules(data, defaultPage);
  };

  const getLoading = () =>
    getListLoading || deleteRewardRule.loading || setDisplayRewardRule.loading;

  const columns = [
    { label: 'STT', id: 'index', minWidth: 30, align: 'center' },
    { label: 'Tên quy tắc', id: 'name', minWidth: 150 },
    { label: 'Tên chương trình', id: 'reward_name', minWidth: 200 },
    {
      label: 'Quy định giá trị',
      id: 'rule_amounts',
      minWidth: 150,
      align: 'left',
      type: CellTypes.NumberArray
    },
    { label: 'Mã loại hóa đơn', id: 'invoice_type_id', minWidth: 150 },
    { label: 'Mô tả', id: 'description', minWidth: 100 },
    { label: 'Ngày tạo', id: 'created', minWidth: 150, type: 'datetime' },
    {
      label: 'Thao tác',
      id: 'actions',
      align: 'right',
      render: (row, index) => {
        const { id, publish } = row;
        return (
          <Stack
            direction="row"
            spacing={defaultSpacing}
            justifyContent="flex-end"
          >
            <CustomButton
              content={publish ? 'Ẩn' : 'Hiện'}
              onClick={() => onSetDisplay(id, !publish)}
            />

            <CustomButton
              onClick={e => {
                e.preventDefault();
                router.push({
                  pathname: '/reward-rules/edit',
                  hash: stringify({ id })
                });
              }}
              content="Sửa"
            />

            <CustomButton content="Xóa" onClick={() => onDelete(id)} />
          </Stack>
        );
      }
    }
  ];
  return (
    <>
      <Head>
        <title>Danh sách quy tắc khuyến mãi</title>
      </Head>

      <BackdropLoading loading={getLoading()} />

      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <CustomButton
          theme="buttonCreateSm"
          content="Thêm mới"
          sx={{ mb: '10px' }}
          onClick={() => {
            router.push('/reward-rules/add');
          }}
        />

        <Box fullWidth>
          <form onSubmit={handleSubmit(onSubmit)}>
            <EachRowFilterWrapper isMobile={isMobile}>
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Từ khoá"
                    variant="outlined"
                    size={defaultSize}
                    sx={defaultSx}
                  />
                )}
              />

              <SelectFilter
                sx={defaultSx}
                size={defaultSize}
                dataSource={Statuses}
                label="Trạng thái"
                onChange={v => setValue('status', v)}
                value={watch('status')}
              />

              <SelectFilter
                sx={defaultSx}
                size={defaultSize}
                dataSource={websitesV3}
                label="Site"
                onChange={v => setValue('site_id', v)}
                value={watch('site_id')}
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
            rows={rewardRules}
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

export default RewardRules;
