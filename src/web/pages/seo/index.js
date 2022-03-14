import {
  Stack,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography
} from '@mui/material';
import DataTable, { RenderIsActive } from 'components/common/data-table';
import { Title } from 'components/common';
import { memo, useEffect, useMemo, useState, useRef, Fragment } from 'react';
import { parse, stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';

import { MainContent } from 'components/layout/common';
import { useRouter } from 'next/router';
import { cityAction } from 'redux/actions';
import { wardAction } from 'redux/actions';
import { seoAction } from 'redux/actions';
import { streetAction } from 'redux/actions';
import { projectAction } from 'redux/actions';

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 200
    }
  }
};

const defaultSize = 'small';
const defaultSx = { width: 200 };

const RenderCommand = ({ cell, dispatch, router }) => {
  const { id, active } = cell.row.original;

  const handleDelete = e => {
    e.preventDefault();
    dispatch(seoAction.deleteSeo.request({ id: id }));
  };
  return (
    <>
      <Stack direction="row" spacing={2}>
        <Button
          color="warning"
          size="small"
          variant="contained"
          onClick={e => {
            e.preventDefault();
            router.push(
              {
                pathname: '/seo/add',
                hash: stringify({ id })
              },
              null,
              { shallow: false }
            );
          }}
        >
          {'Sửa'}
        </Button>

        <Button
          color="error"
          size="small"
          variant="contained"
          onClick={handleDelete}
        >
          {'Xoá'}
        </Button>
      </Stack>
    </>
  );
};

const page = [
  {
    value: '',
    label: ''
  },
  {
    value: 0,
    label: '1.Trang chủ'
  },
  {
    value: 1,
    label: '2.Bán - Loại bất động sản'
  },
  {
    value: 2,
    label: '3.Bán - Kiểu bất động sản'
  },
  {
    value: 3,
    label: '4.Cho thuê - Loại bất động sản'
  },
  {
    value: 4,
    label: '5.Cho thuê - Kiểu bất động sản'
  },
  {
    value: 'store',
    label: 'Mặt bằng, cửa hàng, shop'
  }
];

const ReferTypes = { ward: 8, street: 3, project: 5, wardOrStreet: 0 };

const refer_type_id = [
  {
    value: '',
    label: ''
  },
  {
    value: ReferTypes.wardOrStreet,
    label: 'Đường/Phường'
  },
  {
    value: ReferTypes.street,
    label: 'Đường'
  },
  {
    value: ReferTypes.ward,
    label: 'Phường'
  },
  {
    value: ReferTypes.project,
    label: 'Dự án'
  }
];

const categories = [
  {
    value: '',
    label: ''
  },
  {
    value: 0,
    label: 'Danh mục cấp 1'
  },
  {
    value: 1,
    label: 'Danh mục cấp 2'
  },
  {
    value: 2,
    label: 'Danh mục cấp 3'
  }
];

const is_active = [
  {
    value: '',
    label: ''
  },
  {
    value: 0,
    label: 'Tất cả'
  },
  {
    value: 1,
    label: 'Không hiệu lực'
  },
  {
    value: 2,
    label: 'Hiệu lực'
  }
];

const active_approve = [
  {
    value: '',
    label: ''
  },
  {
    value: 0,
    label: 'Tất cả'
  },
  {
    value: 1,
    label: 'Chưa duyệt'
  },
  {
    value: 2,
    label: 'Đã duyệt'
  }
];

const Seo = () => {
  const dispatch = useDispatch();
  const ref = useRef();
  const router = useRouter();

  const [input, setInput] = useState({});
  const [referType, setReferType] = useState('');
  const [filter, setFilter] = useState([]);

  const handleChange = value => event => {
    setInput({ ...input, [value]: event.target.value });
  };

  const handlePost = e => {
    e.preventDefault();

    router.push(
      {
        pathname: '/seo',
        hash: stringify(input)
      },
      undefined,
      { shallow: true }
    );

    getSeo({ ...input, offset: 0 });
  };

  const { seos, loading } = useSelector(state => state.seo);
  const { districts, cities } = useSelector(state => state.city);
  const { results } = useSelector(state => state.ward);
  const { streets } = useSelector(state => state.street);
  const { projects } = useSelector(state => state.project);

  const getSeo = () => {
    dispatch(seoAction.getSeo.request());
  };
  const getCities = () => {
    dispatch(cityAction.getCities.request());
  };
  const getDistrictsByCityId = ({ cityId }) => {
    dispatch(cityAction.getDistrictsByCityId.request({ cityId }));
  };
  const getWardsByDistrictId = ({ districtId }) => {
    dispatch(wardAction.getWardsByDistrictId.request({ districtId }));
  };
  const getStreetsByDistrictId = ({ districtId }) => {
    dispatch(wardAction.getWardsByDistrictId.request({ districtId }));
  };
  const getProjectsByDistrictId = ({ districtId }) => {
    dispatch(projectAction.getProjectsByDistrictId.request({ districtId }));
  };

  // Effects.
  useEffect(() => {
    getCities();
  }, []);

  useEffect(() => {
    ref.current = parse(location.hash, { parseNumbers: true });

    getDistrictsByCityId({ cityId: ref.current.cityId });
  }, []);

  useEffect(() => {
    ref.current = parse(location.hash, { parseNumbers: true });

    getWardsByDistrictId({ districtId: ref.current.districtId });
  }, []);

  useEffect(() => {
    if (referType == ReferTypes.wardOrStreet) {
      setFilter([]);
    }
    if (referType == ReferTypes.street) {
      setFilter(streets);
    }
    if (referType == ReferTypes.ward) {
      setFilter(results);
    }
    if (referType == ReferTypes.project) {
      setFilter(projects);
    }
  }, [referType]);

  useEffect(() => {
    ref.current = parse(location.hash, { parseNumbers: true });

    getStreetsByDistrictId({ districtId: ref.current.districtId });
  }, []);

  useEffect(() => {
    ref.current = parse(location.hash, { parseNumbers: true });

    getProjectsByDistrictId({ districtId: ref.current.districtId });
  }, []);

  // Render
  const renderPage = cell => {
    const { original } = cell.row;
    return (
      <Fragment>
        <Typography variant="subtitle2">1. {original.namePage}</Typography>
        <Typography variant="subtitle2">+ {original.sector}</Typography>
        <Typography variant="subtitle2">+ {original.cate}</Typography>
      </Fragment>
    );
  };

  const rendercontent = cell => {
    const { original } = cell.row;
    return (
      <Fragment>
        <Typography variant="subtitle2">Heading: {original.heading}</Typography>
        <Typography variant="subtitle2">Title: {original.title}</Typography>
        <Typography variant="subtitle2">
          Description: {original.description}
        </Typography>
        <Typography variant="subtitle2">Keyword: {original.keyword}</Typography>
      </Fragment>
    );
  };

  const columns = useMemo(
    () => [
      {
        Header: '#',
        headerAlign: 'center',
        align: 'center',
        accessor: 'index',
        width: 50
      },
      {
        accessor: 'page',
        Header: 'Trang',
        Cell: cell => renderPage(cell)
      },
      {
        Header: 'Heading/Title/Description/Keyword',
        width: 400,
        Cell: cell => rendercontent(cell)
      },
      {
        Header: 'Hiệu lực',
        width: 70,
        accessor: 'effective'
      },
      {
        Header: 'Ngày update',
        width: 70,
        accessor: 'UpdateDate'
      },
      {
        Header: 'Sử dụng',
        accessor: 'active',
        headerAlign: 'center',
        align: 'center',
        width: 70,
        Cell: RenderIsActive
      },
      {
        id: 'commands',
        Header: '',
        Cell: cell => RenderCommand({ cell, dispatch, router })
      }
    ],
    []
  );

  return (
    <>
      <MainContent>
        <div style={{ paddingTop: 15 }}>
          <Title name="Danh sách SEO" url={{ pathname: '/seo' }} />
          <Stack direction="row" spacing={3}>
            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel id="page">Trang SEO</InputLabel>
              <Select
                labelId="page"
                label="Trang SEO"
                sx={defaultSx}
                size={defaultSize}
                MenuProps={MenuProps}
                value={input?.page ?? ''}
                onChange={handleChange('page')}
              >
                {page.map(option => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel id="categories">Danh mục</InputLabel>
              <Select
                labelId="categories"
                label="Danh Mục"
                sx={defaultSx}
                size={defaultSize}
                MenuProps={MenuProps}
                defaultValue={0}
                value={input?.categories ?? ''}
                onChange={handleChange('categories')}
              >
                {categories.map(option => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel id="city">Tỉnh thành</InputLabel>
              <Select
                labelId="city"
                label="Tỉnh thành"
                sx={defaultSx}
                size={defaultSize}
                MenuProps={MenuProps}
                value={input?.cities ?? ''}
                onChange={event => {
                  const cityId = event.target.value;
                  dispatch(
                    cityAction.getDistrictsByCityId.request({ cityId: cityId })
                  );
                  setInput(state => ({
                    ...state,
                    cities: event.target.value
                  }));
                }}
              >
                {cities.map(option => (
                  <MenuItem key={option.id} value={option.id}>
                    {option.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel id="district">Quận/Huyện</InputLabel>
              <Select
                id="districtId"
                labelId="district"
                label="Quận/Huyện"
                sx={defaultSx}
                size={defaultSize}
                MenuProps={MenuProps}
                disabled={districts.length === 0}
                value={input?.districts ?? ''}
                onChange={event => {
                  const districtId = event.target.value;
                  dispatch(
                    wardAction.getWardsByDistrictId.request({
                      districtId: districtId
                    })
                  );
                  dispatch(
                    streetAction.getStreetsByDistrictId.request({
                      districtId: districtId
                    })
                  );
                  dispatch(
                    projectAction.getProjectsByDistrictId.request({
                      districtId: districtId
                    })
                  );
                  setInput(state => ({
                    ...state,
                    districts: event.target.value
                  }));
                }}
              >
                {districts.map(option => (
                  <MenuItem key={option.id} value={option.id}>
                    {option.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel id="refer_type_id">Đường/Phường</InputLabel>
              <Select
                labelId="refer_type_id"
                label="Đường/Phường"
                sx={defaultSx}
                size={defaultSize}
                MenuProps={MenuProps}
                disabled={districts.length === 0}
                value={input?.refer_type_id}
                onChange={event => {
                  const item = event.target.value;
                  setReferType(item);

                  setInput(state => ({
                    ...state,
                    refer_type_id: event.target.value
                  }));
                }}
              >
                {refer_type_id.map(option => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl sx={{ minWidth: 200 }}>
              <Select
                labelId="FilterId"
                sx={defaultSx}
                size={defaultSize}
                MenuProps={MenuProps}
                value={input?.data}
                disabled={districts.length === 0}
                onChange={handleChange('FilterId')}
              >
                {filter.map(option => (
                  <MenuItem key={option.id} value={option.id}>
                    {option.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </div>

        <div style={{ paddingTop: 15 }}>
          <Stack direction="row" spacing={3}>
            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel id="brand_1">Hãng</InputLabel>
              <Select
                labelId="brand_1"
                label="Hãng"
                sx={defaultSx}
                size={defaultSize}
                MenuProps={MenuProps}
                value={input?.brand_1 ?? ''}
                onChange={handleChange('brand_1')}
              >
                <MenuItem value={0}>brand cấp 1</MenuItem>
              </Select>
            </FormControl>

            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel id="brand_2">Nhãn hiệu</InputLabel>
              <Select
                labelId="brand_2"
                label="Nhãn hiệu"
                sx={defaultSx}
                size={defaultSize}
                MenuProps={MenuProps}
                value={input?.brand_2 ?? ''}
                onChange={handleChange('brand_2')}
              >
                <MenuItem value={0}>brand cấp 2</MenuItem>
              </Select>
            </FormControl>

            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel id="is_active">Trạng thái</InputLabel>
              <Select
                labelId="is_active"
                label="Trạng thái"
                sx={defaultSx}
                size={defaultSize}
                MenuProps={MenuProps}
                value={input?.is_active ?? ''}
                onChange={handleChange('is_active')}
              >
                {is_active.map(option => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel id="active_approve">Trạng thái phê duyệt</InputLabel>
              <Select
                labelId="active_approve"
                label="Trạng thái phê duyệt"
                sx={defaultSx}
                size={defaultSize}
                MenuProps={MenuProps}
                value={input?.active_approve ?? ''}
                onChange={handleChange('active_approve')}
              >
                {active_approve.map(option => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Button variant="contained" onClick={e => handlePost(e)}>
              Hiển thị
            </Button>

            <Button
              color="warning"
              variant="contained"
              onClick={e => {
                e.preventDefault();
                router.push(
                  {
                    pathname: '/seo/add',
                    hash: stringify({ ...input })
                  },
                  null,
                  { shallow: true }
                );
              }}
            >
              Thêm mới
            </Button>
          </Stack>
        </div>

        <DataTable
          stickyHeader
          mode="none"
          loading={loading}
          columns={columns}
          onChange={() => 0}
          items={seos}
        />
      </MainContent>
    </>
  );
};

export default memo(Seo);
