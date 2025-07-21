import {
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { ComboBox, CustomButton } from 'components/common';
import CheckIcon from '@mui/icons-material/Check';
import ClearIcon from '@mui/icons-material/Clear';
import { BreadCrumb, Page, Box } from 'components/layout/common';
import Head from 'next/head';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';
import { cityAction, wardAction } from 'redux/actions';
import { FilterKeys } from 'utils';
import { BackdropLoading, SimpleTable } from 'components/common';
import { parse, stringify } from 'query-string';

const defaultSize = 'small';
const defaultSpacing = 3;
const defaultSxFilter = { width: 300, background: 'white' };
const defaultLimit = 20;
const defaultPage = 1;
const formDefaultValues = {
  keyword: '',
  limit: 20,
  offset: 0,
  city_id: 0,
  status: 0,
  merge_type: -1
};

const statuses = [
  { label: 'Tất cả', value: -1 },
  { label: 'Chưa hoàn thành', value: 0 },
  { label: 'Hoàn thành', value: 1 }
];

const mergeTypes = [
  { label: 'Tất cả', value: -1 },
  { label: 'Chưa ánh xạ', value: 0 },
  { label: 'Cũ', value: 1 },
  { label: 'Mới', value: 2 }
];

const MigrateWards = () => {
  const BC_data = [{ label: 'Quản lý phường mới' }];
  const router = useRouter();
  const dispatch = useDispatch();
  const { citiesV2 } = useSelector(state => state.city);
  const {
    getMigrateWards: {
      pageCount,
      migrateWards,
      loading,
      message: getMigrateMessage,
      total
    }
  } = useSelector(state => state.ward);

  const [curPage, setCurPage] = useState(defaultPage);
  const { control, handleSubmit, reset, getValues, watch, setValue } = useForm({
    defaultValues: formDefaultValues,
    mode: 'onBlur'
  });

  const citiesOptions = [
    { id: 0, name: 'Tất cả' },
    ...citiesV2.filter(city => city.parent_id === 0)
  ];

  // Fetch cities.
  useEffect(() => {
    dispatch(cityAction.getCitiesV2.request());
  }, []);

  // Get data message.
  useEffect(() => {
    if (getMigrateMessage.content) {
      const { content, type } = getMigrateMessage;
      toast(content, { type });
    }
  }, [getMigrateMessage]);

  // Get filter from localStorage and fetch data
  useEffect(() => {
    const dataFilter = localStorage.getItem(FilterKeys.MigrateWards);
    let dataFilterParse = JSON.parse(dataFilter);
    let data = getValues();
    if (dataFilterParse) {
      filterData(dataFilterParse);

      reset(dataFilterParse);
      setCurPage(dataFilterParse.offset / defaultLimit + 1);
    } else {
      filterData({
        ...data
      });
      reset({
        ...data
      });
    }
  }, []);

  // Dispatch get migrateWards.
  const filterData = data => {
    dispatch(wardAction.getMigrateWards.request(data));
  };
  const onSubmit = data => {
    // Reset trang đầu tiên.
    setCurPage(defaultPage);
    pushRouteAndGetMigrateWards(data, defaultPage);
  };
  /** router.push có hash, lấy lại giá trị. */
  const pushRouteAndGetMigrateWards = (data, page) => {
    data.offset = page > 1 ? (page - 1) * defaultLimit : 0;
    data.limit = defaultLimit;

    filterData({
      ...data
    });

    localStorage.setItem(
      FilterKeys.MigrateWards,
      JSON.stringify({
        ...data
      })
    );
  };

  const pageChangeHandler = page => {
    setCurPage(page);
    const data = getValues();
    pushRouteAndGetMigrateWards(data, page);
  };

  const onCityChange = v => {
    setValue('city_id', v);
  };

  const getMergeTypeDisplay = type => {
    let rs = '';
    mergeTypes.forEach(item => {
      if (item.value == type) {
        rs = item.label;
      }
    });
    return rs;
  };

  const renderCheckBox = value => {
    if (value == 1) {
      return <CheckIcon key="_" fontSize="medium" color="success" />;
    }
    return <ClearIcon key="_" fontSize="medium" color="error" />;
  };

  const columns = useMemo(() => [
    { id: 'index', label: 'Stt', minWidth: 30 },
    { label: 'Mã', id: 'code', minWidth: 170 },
    { label: 'Tỉnh/Thành', id: 'city_name', minWidth: 170 },
    { label: 'Phường/Xã', id: 'name', minWidth: 170 },
    { label: 'Danh sách sáp nhập', id: 'merge_name', minWidth: 170 },
    {
      label: 'Ánh xạ',
      align: 'center',
      id: 'merge_type',
      render: item => {
        return <Typography>{getMergeTypeDisplay(item.merge_type)}</Typography>;
      },
      minWidth: 170
    },
    {
      label: 'Hoàn thành',
      align: 'center',
      id: 'status',
      render: item => {
        return <> {renderCheckBox(item.status)}</>;
      },
      minWidth: 170
    },
    {
      id: 'commands',
      label: 'Thao tác',
      align: 'right',
      render: item => {
        return (
          <Stack
            spacing={defaultSpacing}
            direction="row"
            justifyContent="flex-end"
          >
            <CustomButton
              content="Ánh xạ"
              sx={{ background: '#0096FF' }}
              onClick={() =>
                router.push(
                  {
                    pathname: 'migrate-wards/mapping',
                    hash: stringify({
                      id: item.id
                    })
                  },
                  null,
                  { shallow: true }
                )
              }
            />
          </Stack>
        );
      }
    }
  ]);

  return (
    <>
      <Head>
        <title>Quản lý phường xã mới</title>
      </Head>
      <BackdropLoading loading={loading} />
      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={{ xs: 1, sm: 2, md: 2 }} mb={2}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={{ xs: 1, sm: 2, md: 2 }}
              alignItems="center"
            >
              <ComboBox
                labelAttribute="name"
                valueAttribute="id"
                options={citiesOptions}
                label="Tỉnh/Thành"
                isOptionEqualToValue={(option, value) => option.id === value.id}
                onChange={v => onCityChange(v)}
                value={watch('city_id')}
                sx={defaultSxFilter}
                size={defaultSize}
              />
              <FormControl sx={defaultSxFilter} size={defaultSize}>
                <InputLabel id="status_label">Trạng thái</InputLabel>
                <Controller
                  name="status"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      labelId="status_label"
                      label="Trạng thái"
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
              <FormControl sx={defaultSxFilter} size={defaultSize}>
                <InputLabel id="mergeTypes_label">Ánh xạ</InputLabel>
                <Controller
                  name="merge_type"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      labelId="mergeTypes_label"
                      label="Ánh xạ"
                    >
                      {mergeTypes.map(item => (
                        <MenuItem key={item.value} value={item.value}>
                          {item.label}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                />
              </FormControl>

              <FormControl sx={defaultSxFilter}>
                <Controller
                  name="keyword"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Từ khóa (Phường/Xã)"
                      size={defaultSize}
                    />
                  )}
                />
              </FormControl>

              <CustomButton
                type="submit"
                content="Tìm kiếm"
                theme="buttonSearchSm"
              />
            </Stack>
          </Stack>
        </form>

        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, overflow: 'visible' }}
        >
          <SimpleTable
            columns={columns}
            rows={migrateWards}
            page={curPage}
            count={pageCount}
            total={total}
            onPageChange={pageChangeHandler}
          />
        </Box>
      </Page>
    </>
  );
};
export default MigrateWards;
