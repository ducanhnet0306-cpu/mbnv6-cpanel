import {
  Backdrop,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Button
} from '@mui/material';
import { DatePicker, LoadingButton } from '@mui/lab';
import {
  Confirmation,
  DataTable,
  RenderIsActive,
  RenderDate
} from 'components/common';
import { Box } from '@mui/system';
import { Title } from 'components/common';
import { MainContent } from 'components/layout/common';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';
import {
  defaultDateFormat,
  defaultDateMask,
  formatDateTime,
  MSG_TYPES
} from 'utils';
import { useMemo, useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { rewardAction } from 'redux/actions';
import { toast } from 'react-toastify';
import { parse, stringify } from 'query-string';

const defaultSpacing = 3;
const defaultSx = { width: 300 };
const defaultSize = 'small';
const defaultLimit = 20;
const defaultPage = 1;

const siteIds = [
  { label: 'Muaban.net', value: 1 },
  { label: 'Mogi.vn', value: 2 }
];
const statuses = [
  { label: 'Không hiển thị', value: 0 },
  { label: 'Hiển thị', value: 1 }
];

const formDefaultValues = {
  site_id: siteIds[0].value,
  name: '',
  status: statuses[0].value,
  start_date: '2021-12-31',
  end_date: '2022-02-01'
};

const Rewards = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  const {
    getRewards: { pageCount, rewards, loading, message: getRewardsMessage },
    deleteReward: deleteRewardMessage,
    publishReward: publishRewardMessage
  } = useSelector(state => state.reward);
  const {
    control,
    handleSubmit,
    reset,
    getValues,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues: formDefaultValues,
    mode: 'onBlur'
  });

  const [curPage, setCurPage] = useState(defaultPage);

  const onPublish = useCallback((id, publish) =>
    dispatch(rewardAction.publishReward.request({ id, publish }))
  );

  // Publish message.
  useEffect(() => {
    if (publishRewardMessage.content) {
      const { content, type } = publishRewardMessage;
      toast(content, { type });
      // Fetch lại data.
      if (type === MSG_TYPES.SUCCESS) {
        const data = getValues();
        pushRouteAndGetRewards(data, curPage);
      }
    }
  }, [publishRewardMessage]);

  const onSubmit = data => {
    // Reset trang đầu tiên.
    setCurPage(defaultPage);
    pushRouteAndGetRewards(data, defaultPage);
  };

  // Dispatch get rewards.
  const filterRewards = data => {
    dispatch(rewardAction.getRewards.request(data));
  };

  const pushRouteAndGetRewards = (data, page) => {
    data.offset = page > 1 ? (page - 1) * defaultLimit : 0;
    data.limit = defaultLimit;
    router.push({ pathname: '/rewards', hash: stringify(data) }, undefined, {
      shallow: true
    });
    filterRewards(data);
  };

  const pageChangeHandler = (e, page) => {
    setCurPage(page);
    const data = getValues();
    pushRouteAndGetRewards(data, page);
  };

  const columns = useMemo(() => [
    { Header: '#', accessor: 'index', width: 70 },
    { accessor: 'id', Header: 'ID' },
    { Header: 'Tên', accessor: 'name', width: 170 },
    { Header: 'Hiệu lực', accessor: 'publish', Cell: RenderIsActive },
    {
      Header: 'Ngày bắt đầu',
      accessor: 'start_date',
      Cell: ({ cell }) => RenderDate({ cell, dateFormat: defaultDateFormat })
    },
    {
      Header: 'Ngày kết thúc',
      accessor: 'end_date',
      Cell: ({ cell }) => RenderDate({ cell, dateFormat: defaultDateFormat })
    },
    {
      id: 'commands',
      Header: '',
      Cell: cell => {
        const { id, publish } = cell.row.values;
        return (
          <Stack spacing={defaultSpacing} direction="row">
            <Button variant="outlined" onClick={() => onPublish(id, !publish)}>
              {publish ? 'Ẩn' : 'Hiển thị'}
            </Button>

            <Button
              variant="outlined"
              onClick={() =>
                router.push(
                  { pathname: '/rewards/edit', hash: stringify({ id }) },
                  null,
                  { shallow: true }
                )
              }
            >
              Sửa
            </Button>

            <Button
              color="error"
              variant="outlined"
              //onClick={() => onDelete(id)}
            >
              Xoá
            </Button>
          </Stack>
        );
      }
    }
  ]);

  return (
    <Box m={4}>
      <Title name="Danh sách chương trình thưởng" />
      <Paper sx={{ padding: 2 }}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={defaultSpacing} direction="row">
            <FormControl>
              <InputLabel id="site_id_label">Website</InputLabel>
              <Controller
                name="site_id"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="site_id_label"
                    label="Website"
                    sx={defaultSx}
                    size={defaultSize}
                  >
                    {siteIds.map(item => (
                      <MenuItem key={item.value} value={item.value}>
                        {item.label}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>
            <FormControl>
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Tên chương trình"
                    sx={defaultSx}
                    size={defaultSize}
                    variant="outlined"
                  ></TextField>
                )}
              />
            </FormControl>

            <FormControl>
              <InputLabel id="status_label">Trạng thái</InputLabel>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="status_label"
                    label="Trạng thái"
                    sx={defaultSx}
                    size={defaultSize}
                  >
                    {statuses.map(item => (
                      <MenuItem key={item.value} value={item.value}>
                        {item.label}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>
          </Stack>
          <Stack spacing={defaultSpacing} direction="row" sx={{ marginTop: 3 }}>
            <LoadingButton type="submit" variant="outlined">
              Hiển thị
            </LoadingButton>
          </Stack>
        </form>
      </Paper>
      <DataTable
        stickyHeader
        columns={columns}
        items={rewards}
        limit={defaultLimit}
        loading={loading}
        mode="normal"
        page={curPage}
        pageCount={pageCount}
        onChange={pageChangeHandler}
      />
    </Box>
  );
};

export default Rewards;
