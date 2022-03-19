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
import { SnackbarWrapper, Title } from 'components/common';
import { memo, useEffect, useMemo, useState, useRef, Fragment } from 'react';
import { parse, stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';

import { MainContent } from 'components/layout/common';
import { useRouter } from 'next/router';
import { cityAction } from 'redux/actions';
import { wardAction } from 'redux/actions';
import { seoTemplateAction } from 'redux/actions';
import { streetAction } from 'redux/actions';
import { projectAction } from 'redux/actions';
import { formatDateTime } from 'utils';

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
    dispatch(seoTemplateAction.deleteSeoTemplate.request({ id: id }));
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
                pathname: '/seos/templates/add',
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
    value: 1,
    label: '1.Trang chủ'
  },
  {
    value: 7,
    label: '2.Trang tất cá chuyên mục'
  },
  {
    value: 2,
    label: '3.Trang chuyên mục cấp 1'
  },
  {
    value: 3,
    label: '4.Trang chuyên mục cấp 2'
  },
  {
    value: 4,
    label: '5.Trang chuyên mục cấp 3'
  },
  {
    value: 5,
    label: 'Trang chuyên mục cấp 4'
  },
  {
    value: 6,
    label: 'Trang chi tiết'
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
        pathname: '/seos/templates',
        hash: stringify(input)
      },
      undefined,
      { shallow: true }
    );

    getSeoTemplates({ ...input });
  };

  const { seoTemplates, loading, message, open } = useSelector(
    state => state.seoTemplate
  );
  const { districts, cities } = useSelector(state => state.city);
  const { results } = useSelector(state => state.ward);
  const { streets } = useSelector(state => state.street);
  const { projects } = useSelector(state => state.project);

  const getSeoTemplates = data => {
    dispatch(seoTemplateAction.getSeoTemplates.request(data));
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

  // Render
  const renderPage = cell => {
    const { original } = cell.row;
    return (
      <Fragment>
        <Typography variant="subtitle2">{original.page_name}</Typography>
        <Typography variant="subtitle2">
          Khu vực: {cities.find(x => x.id == original.city_id)?.name}
        </Typography>
      </Fragment>
    );
  };

  console.log(
    'district',
    districts.find(x => x.id == origin.district_id)?.name
  );

  const rendercontent = cell => {
    const { original } = cell.row;
    return (
      <Fragment>
        <Typography variant="subtitle2">
          Heading: {original.head_title}
        </Typography>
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
        accessor: 'publish',
        headerAlign: 'center',
        align: 'center',
        width: 70,
        Cell: RenderIsActive
      },
      {
        Header: 'Ngày update',
        width: 70,
        accessor: 'updated',
        Cell: cell => <>{formatDateTime(cell.row.values.updated)}</>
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
          <Title name="Danh sách SEO" url={{ pathname: '/seos/templates' }} />
          <Stack direction="row" spacing={3}>
            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel id="page_id">Trang SEO</InputLabel>
              <Select
                labelId="page_id"
                label="Trang SEO"
                sx={defaultSx}
                size={defaultSize}
                MenuProps={MenuProps}
                value={input?.page_id ?? ''}
                onChange={handleChange('page_id')}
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
                value={input?.category_id ?? ''}
                onChange={handleChange('category_id')}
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
                value={input?.city_id ? input?.city_id : ''}
                onChange={event => {
                  const cityId = event.target.value;
                  dispatch(
                    cityAction.getDistrictsByCityId.request({ cityId: cityId })
                  );
                  setInput(state => ({
                    ...state,
                    city_id: event.target.value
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
                value={input?.district_id ? input?.district_id : ''}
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
                    district_id: event.target.value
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
                value={input?.refer_type_id ?? ''}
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
                value={input?.refer_id ? input?.refer_id : ''}
                disabled={districts.length === 0}
                onChange={handleChange('refer_id')}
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
            {/* <FormControl sx={{ minWidth: 200 }}>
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
            </FormControl> */}

            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel id="is_active">Trạng thái</InputLabel>
              <Select
                labelId="is_active"
                label="Trạng thái"
                sx={defaultSx}
                size={defaultSize}
                MenuProps={MenuProps}
                value={input?.publish_status ?? ''}
                onChange={handleChange('publish_status')}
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
                value={input?.approve_status ?? ''}
                onChange={handleChange('approve_status')}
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
                    pathname: '/seos/templates/add',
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
          items={seoTemplates}
        />

        {message && (
          <SnackbarWrapper
            key={message.type}
            open={open}
            handleClose={() => dispatch(seoTemplateAction.cleanMessage())}
            color={message.type}
            content={message.content}
          />
        )}
      </MainContent>
    </>
  );
};

export default memo(Seo);
