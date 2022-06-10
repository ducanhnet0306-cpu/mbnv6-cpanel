import { Button, Stack, TextField } from '@mui/material';
import { BackdropLoading } from 'components/common';
import ComboBox from 'components/common/combobox';
import SimpleTable from 'components/common/simple-table-design';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useLocation } from 'components/projects/useLocation';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { cityAction, projectAction, streetAction } from 'redux/actions';

const limit = 20;

const BC_data = [{ label: 'Dự án' }];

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

  const currentParamsRef = useRef({});

  const [input, setInput] = useState(() => {
    const { keyword, offset } = parse(location.hash);
    return {
      keyword: keyword || '',
      offset: +offset || 0,
      limit
    };
  });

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
      handleSearch({ recall: true });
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
      handleSearch({ recall: !shouldPrevPage, offset });
    }
  }, [deleteProject.result]);

  // Filter Region
  const locationFilter = useLocation(() => {
    const { city_id, district_id, street_id } = parse(location.hash, {
      parseNumbers: true
    });
    return { city_id, district_id, street_id };
  });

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

  useEffect(() => {
    if (Object.keys(parse(location.hash)).length > 0) {
      handleSearch({});
    }
    return () => dispatch(projectAction.resetState);
  }, []);

  function handleChange(type) {
    if (type === 'page') {
      return v => handleSearch({ offset: (v - 1) * limit });
    }
    return v => setInput({ ...input, [type]: v });
  }

  function handleBlur(e) {
    handleChange('keyword')(e.target.value);
  }

  function handleSearch({ recall = false, offset = -1 }) {
    if (recall) {
      dispatch(projectAction.filterProjects.request(currentParamsRef.current));
      return;
    }
    let buildParams = {
      ...input,
      ...locationFilter.getValue()
    };
    if (offset >= 0) {
      handleChange('offset')(offset);
      buildParams.offset = offset;
    }
    currentParamsRef.current = buildParams;
    dispatch(projectAction.filterProjects.request(buildParams));
    router.push('#' + stringify(buildParams), undefined, { shallow: true });
  }

  // define column of table
  const columns = useMemo(() => {
    function handleDelete(id) {
      let text = `Bạn có chắc sẽ xóa dự án này chứ?`;
      if (!confirm(text)) {
        return;
      }
      dispatch(projectAction.deleteProject.request({ id }));
    }
    function handleChangeDisplay(id, newValue) {
      dispatch(projectAction.publishProject.request({ id, publish: newValue }));
    }

    return [
      { id: 'index', type: 'index', label: 'STT', minWidth: 70 },
      { id: 'name', label: 'Tên', minWidth: 340 },
      {
        id: 'function',
        label: 'Thao tác',
        minWidth: 100,
        align: 'right',
        render: (row, index) => {
          return (
            <>
              <Button
                sx={{ minWidth: 50 }}
                onClick={() => handleChangeDisplay(row.id, !row.publish)}
              >
                {row.publish ? 'Ẩn' : 'Hiện'}
              </Button>
              <Button
                sx={{ minWidth: 70 }}
                onClick={() =>
                  router.push(router.pathname + '/edit#id=' + row.id)
                }
              >
                Chi tiết
              </Button>
              <Button
                onClick={() => handleDelete(row.id)}
                color="error"
                sx={{ minWidth: 50 }}
              >
                Xóa
              </Button>
            </>
          );
        }
      }
    ];
  }, []);

  return (
    <Page
      title="Quản lý danh sách dự án"
      BreadcrumbRender={<BreadCrumb options={BC_data} />}
      handleAdd={() => router.push(router.pathname + '/add')}
    >
      <Box fullWidth>
        <Stack direction="row" gap={2} flexWrap="wrap">
          <TextField
            sx={{ minWidth: 200, flex: 1 }}
            label="Tên"
            variant="outlined"
            onBlur={handleBlur}
            defaultValue={input.keyword}
          />
          <ComboBox
            sx={{ minWidth: 200, flexBasis: 0 }}
            options={cityOptions}
            label="Tỉnh thành"
            labelAttribute="name"
            valueAttribute="id"
            value={locationFilter.value.city_id}
            onChange={locationFilter.onChangeCity}
          />
          {districtOptions.length > 0 && (
            <ComboBox
              sx={{ minWidth: 200, flexBasis: 0 }}
              options={districtOptions}
              label="Quận/Huyện"
              labelAttribute="name"
              valueAttribute="id"
              value={locationFilter.value.district_id}
              onChange={locationFilter.onChangeDistrict}
            />
          )}
          {streetOptions.length > 0 && (
            <ComboBox
              sx={{ minWidth: 200, flexBasis: 0 }}
              options={streetOptions}
              label="Đường"
              labelAttribute="name"
              valueAttribute="id"
              value={locationFilter.value.street_id}
              onChange={locationFilter.onChangeStreet}
            />
          )}
          <Button
            sx={{ minWidth: 100 }}
            onClick={() => handleSearch({ offset: 0 })}
            disabled={filterProjects.loading}
          >
            Tìm kiếm
          </Button>
        </Stack>
      </Box>
      <Box
        fullWidth
        isPadding={false}
        style={{ maxHeight: 'calc(100vh - 64px)', marginBottom: -32 }}
      >
        <SimpleTable
          columns={columns}
          rows={result?.items}
          page={1 + Math.floor(input?.offset / limit)}
          count={Math.ceil(result?.total / limit)}
          onPageChange={handleChange('page')}
        />
      </Box>
      <BackdropLoading
        loading={
          filterProjects.loading ||
          deleteProject.loading ||
          publishProject.loading
        }
      />
    </Page>
  );
}
