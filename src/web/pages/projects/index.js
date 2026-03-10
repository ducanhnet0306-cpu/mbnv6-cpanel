import { Stack, TextField } from '@mui/material';
import {
  BackdropLoading,
  ComboBox,
  CustomButton,
  SimpleTable
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useLocation } from 'components/projects/useLocation';
import { useRouter } from 'next/router';
import { stringify } from 'query-string';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { cityAction, projectAction, streetAction } from 'redux/actions';
import Head from 'next/head';
import { FilterKeys } from 'utils';

const limit = 20;
const defaultSx = { width: 250, background: 'white' };
const defaultSize = 'small';

const BC_data = [{ label: 'Danh mục' }, { label: 'Location - Dự án' }];

export default function Listing() {
  const router = useRouter();
  const dispatch = useDispatch();

  const {
    citiesConfig: { citiesConfigs }
  } = useSelector(state => state.city);
  const { streetsByDistrictId } = useSelector(state => state.street);
  const { filterProjects, deleteProject, publishProject } = useSelector(
    state => state.project
  );
  const { result } = filterProjects;

  const [input, setInput] = useState({
    keyword: '',
    offset: 0,
    limit
  });

  // Filter Region
  const locationFilter = useLocation(() => {
    const searchHistory =
      JSON.parse(localStorage.getItem(FilterKeys.Projects)) || {};
    const { city_id, district_id, street_id } = searchHistory;
    return { city_id, district_id, street_id };
  });

  useEffect(() => {
    const dataFilter = JSON.parse(localStorage.getItem(FilterKeys.Projects));
    let value = input;
    if (dataFilter) {
      value = {
        ...value,
        ...dataFilter
      };
      setInput({ ...value });
      handleSearch(dataFilter);
    }
    return () => dispatch(projectAction.resetState);
  }, []);

  // Handle error of filterProjects action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = filterProjects;
    if (!loading && type) {
      toast.error(message);
    }
  }, [filterProjects.loading]);

  // Handle error of deleteProject action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = deleteProject;
    if (!loading && type) {
      toast.error(message);
    }
  }, [deleteProject.loading]);

  // Handle error of publishProject action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = publishProject;
    if (!loading && type) {
      toast.error(message);
    }
  }, [publishProject.loading]);

  // Handle success of publishProject action
  useEffect(() => {
    const { result } = publishProject;
    if (result) {
      const { message } = result;
      toast.success(message);
      handleSearch(input);
    }
  }, [publishProject.result]);

  // Handle success of deleteProject action
  useEffect(() => {
    if (deleteProject.result) {
      const { message } = deleteProject.result;
      toast.success(message);
      let offset = input.offset;
      let shouldPrevPage = result.items.length < 2 && offset > 0;
      if (shouldPrevPage) {
        offset -= limit;
      }
      handleSearch({ ...input, offset });
    }
  }, [deleteProject.result]);

  useEffect(() => {
    dispatch(cityAction.getCitiesConfig.request());
  }, []);

  useEffect(() => {
    const { district_id } = locationFilter.value;
    if (district_id > 0) {
      dispatch(
        streetAction.getStreetsByDistrictId.request({
          districtId: district_id
        })
      );
    }
  }, [locationFilter.value.district_id]);

  const cityOptions = useMemo(() => {
    if (citiesConfigs) {
      return Object.entries(citiesConfigs)
        .filter(x => x[1].parent == 0)
        .map(x => x[1]);
    }
    return [];
  }, [citiesConfigs]);

  const districtOptions = useMemo(() => {
    const { city_id } = locationFilter.value;
    if (city_id > 0 && citiesConfigs) {
      return Object.entries(citiesConfigs)
        .filter(x => x[1].parent == city_id)
        .map(x => x[1]);
    }
    return [];
  }, [locationFilter.value.city_id, citiesConfigs]);

  const streetOptions = useMemo(() => {
    const { district_id } = locationFilter.value;

    if (streetsByDistrictId.length > 0 && district_id > 0) {
      return streetsByDistrictId;
    }
    return [];
  }, [streetsByDistrictId, locationFilter.value.district_id]);

  // End Filter Region

  function handleChange(type) {
    if (type === 'page') {
      return v => handleSearch({ ...input, offset: (v - 1) * limit });
    }
    return v => setInput({ ...input, [type]: v });
  }

  function handleBlur(e) {
    handleChange('keyword')(e.target.value);
  }

  function handleSearch(data) {
    let inputValues = input;
    inputValues = {
      ...inputValues,
      keyword: data.keyword ?? input.keyword,
      status: data.status ?? 1,
      offset: data.offset ?? input.offset
    };
    let buildParams = {
      ...inputValues,
      ...locationFilter.getValue()
    };
    setInput({ ...inputValues });
    dispatch(projectAction.filterProjects.request(buildParams));

    localStorage.setItem(FilterKeys.Projects, JSON.stringify(buildParams));
    router.push('#' + stringify(buildParams), undefined, { shallow: true });
  }

  // define column of table
  const columns = [
    { id: 'index', label: 'STT', minWidth: 70 },
    { id: 'name', label: 'Tên', minWidth: 340 },
    {
      id: 'function',
      label: 'Thao tác',
      minWidth: 100,
      align: 'right',
      render: row => {
        return (
          <Stack spacing={2} direction="row" justifyContent="flex-end">
            <CustomButton
              content="Chi tiết"
              onClick={() =>
                router.push(router.pathname + '/edit#id=' + row.id)
              }
            />
          </Stack>
        );
      }
    }
  ];

  const renderTable = useMemo(() => {
    let rows = [];
    if (result?.items?.length > 0) {
      rows = result.items.map((item, index) => ({
        ...item,
        index: input.offset + index + 1
      }));
    }
    return (
      <>
        {result?.items?.length > 0 && (
          <Box
            fullWidth
            isPadding={false}
            style={{ marginBottom: -14, overflow: 'visible' }}
          >
            <SimpleTable
              columns={columns}
              rows={rows}
              page={1 + Math.floor(input?.offset / limit)}
              count={Math.ceil(result?.total / limit)}
              onPageChange={handleChange('page')}
              total={result?.total}
            />
          </Box>
        )}
      </>
    );
  }, [filterProjects, citiesConfigs]);

  return (
    <>
      <Head>
        <title>Danh mục | Location - Dự án</title>
      </Head>

      <BackdropLoading
        loading={
          filterProjects.loading ||
          deleteProject.loading ||
          publishProject.loading
        }
      />

      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <Box fullWidth>
          <Stack direction="row" gap={2} flexWrap="wrap">
            <TextField
              sx={defaultSx}
              label="Tên"
              variant="outlined"
              onChange={handleBlur}
              value={input.keyword}
              size={defaultSize}
            />

            <ComboBox
              sx={defaultSx}
              options={cityOptions}
              label="Tỉnh thành"
              labelAttribute="name"
              valueAttribute="id"
              value={locationFilter.value.city_id || 0}
              onChange={locationFilter.onChangeCity}
              size={defaultSize}
            />

            {districtOptions.length > 0 && (
              <ComboBox
                sx={defaultSx}
                options={districtOptions}
                label="Quận/Huyện"
                labelAttribute="name"
                valueAttribute="id"
                value={locationFilter.value.district_id}
                onChange={locationFilter.onChangeDistrict}
                size={defaultSize}
              />
            )}

            {streetOptions.length > 0 && (
              <ComboBox
                sx={defaultSx}
                options={streetOptions}
                label="Đường"
                labelAttribute="name"
                valueAttribute="id"
                value={locationFilter.value.street_id}
                onChange={locationFilter.onChangeStreet}
                size={defaultSize}
              />
            )}

            <CustomButton
              sx={{ minWidth: 100 }}
              onClick={() => handleSearch({ ...input, offset: 0 })}
              theme="buttonSearchSm"
              content="Tìm kiếm"
              type="submit"
            />
          </Stack>
        </Box>

        {renderTable}
      </Page>
    </>
  );
}
