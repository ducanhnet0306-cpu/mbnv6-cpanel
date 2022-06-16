import {
  Stack,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  Paper,
  TextField
} from '@mui/material';
import { DataTable, RenderIsActive, Title } from 'components/common';
import { useEffect, useState, Fragment } from 'react';
import { stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';
import { parse } from 'query-string';
import { MainContent } from 'components/layout/common';
import { useRouter } from 'next/router';
import { cityAction, seoTypeAction } from 'redux/actions';
import { wardAction } from 'redux/actions';
import { seoAction } from 'redux/actions';
import { streetAction } from 'redux/actions';
import { projectAction } from 'redux/actions';
import { formatDateTime } from 'utils';
import CategoryFilter from './category-filter';
import ReferTypeFilter from './refer_type_filter';
import { toast } from 'react-toastify';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';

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
const defaultSx = { width: 250 };
const defaultSx2 = { width: 200 };
const defaultParamsReferTypeFilter = {
  brand_id: 0,
  model_id: 0
};

const defaultLimit = 20;

const defaultParamsCategoryFilter = {
  0: 0
};

let cities = [];

const RenderCommand = ({ cell, dispatch, router }) => {
  const { id } = cell.row.original;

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
                pathname: '/seos/edit',
                hash: stringify({ id })
              },
              null,
              { shallow: false }
            );
          }}
        >
          Sửa
        </Button>

        <Button
          color="error"
          size="small"
          variant="contained"
          onClick={handleDelete}
        >
          Xoá
        </Button>
      </Stack>
    </>
  );
};

const is_active = [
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

const sources = [
  {
    value: 0,
    label: 'Tất cả'
  },
  {
    value: 1,
    label: 'Nhân viên'
  },
  {
    value: 2,
    label: 'Tự động'
  }
];

const seo_template_types = [
  {
    value: 0,
    label: 'Tất cả'
  },
  {
    value: 1,
    label: 'Không kế thừa'
  },
  {
    value: 2,
    label: 'Kế thừa'
  }
];

const keyword_types = [
  {
    value: 'url',
    label: 'Url'
  },
  {
    value: 'name',
    label: 'Name'
  },
  {
    value: 'hashurl',
    label: 'HashUrl'
  }
];

let defaultInput = {
  category_id: 0,
  city_id: 0,
  district_id: 0,
  refer_type_id: 0,
  refer_id: 0,
  seo_type_id: 0,
  source: 0,
  seo_template_type: 0,
  keyword_type: 'url',
  keyword: ''
};

const Seos = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  const [input, setInput] = useState({});
  const [referType, setReferType] = useState('');
  const [filter, setFilter] = useState([]);

  const [showCategoryFilter, setShowCategoryFilter] = useState(false);
  // settingFilter lưu thông tin để ẩn hiện cá thành phần của bộ lọc
  const [settingFilter, setSettingFilter] = useState(null);

  // paramsCategoryFilter lưu thông tin của các cấp danh mục tìm kiếm.
  const [paramsCategoryFilter, setParamsCategoryFilter] = useState(null);

  // paramsReferTypeFilter lưu thông tin của brand_id và model_id trường hợp có hiện thị brand và model.
  const [paramsReferTypeFilter, setParamsReferTypeFilter] = useState(null);

  const { pageInitial, seos, loading, message, getCategoryConfig, onDelete } =
    useSelector(state => state.seo);
  const { seo_pages, refer_types } = pageInitial;
  const {
    citiesConfig: { citiesConfigs }
  } = useSelector(state => state.city);
  const { results } = useSelector(state => state.ward);
  const { streetsByDistrictId } = useSelector(state => state.street);
  const { projects } = useSelector(state => state.project);
  const { seoTypes } = useSelector(state => state.seoType);
  const [districts, setDistricts] = useState([]);

  // Function

  const getDataForFilter = districtId => {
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
  };

  const setSettingByPageId = pageId => {
    let setting = seo_pages.find(p => p.id == pageId);

    setShowCategoryFilter(setting?.has_category ?? false);
    setSettingFilter({
      ...setting
    });
  };

  // Handler.
  const handleChange = value => event => {
    setInput({ ...input, [value]: event.target.value });
  };

  const handleCategoryFilter = () => event => {
    let page_id = event.target.value;
    setInput({
      ...input,
      page_id: page_id,
      category_id: 0,
      city_id: 0,
      district_id: 0,
      refer_type_id: 0,
      refer_id: 0,
      params_category_filter: defaultParamsCategoryFilter,
      params_refer_type_filter: defaultParamsReferTypeFilter
    });

    setFilter([]);
    setDistricts([]);
    setSettingByPageId(page_id);
    setParamsCategoryFilter(defaultParamsCategoryFilter);
    setParamsReferTypeFilter(defaultParamsReferTypeFilter);
  };

  const handleDistrictsChange = event => {
    const districtId = event.target.value;
    if (districtId > 0) {
      getDataForFilter(districtId);
    } else {
      setFilter([]);
    }

    setInput({
      ...input,
      district_id: event.target.value,
      refer_id: 0
    });
  };

  const handlePost = (e, offset) => {
    e.preventDefault();

    defaultInput = {
      ...defaultInput,
      ...input,
      offset: offset || 0,
      limit: defaultLimit
    };

    router.push(
      {
        pathname: '/seos',
        hash: stringify({
          ...defaultInput,
          params_category_filter: JSON.stringify(paramsCategoryFilter),
          params_refer_type_filter: JSON.stringify(paramsReferTypeFilter)
        })
      },
      undefined,
      { shallow: true }
    );
    dispatch(seoAction.getSeos.request({ ...defaultInput }));
  };

  const onPageChange = (e, page) => {
    let offset = page === 1 ? 0 : (page - 1) * defaultLimit;
    handlePost({ preventDefault: x => x }, offset);
  };

  // Effects.
  useEffect(() => {
    if (location.hash) {
      let params = parse(location.hash, { parseNumbers: true });

      if (params.page_id) {
        setSettingByPageId(params.page_id);
      }

      if (params.params_category_filter) {
        params.params_category_filter = JSON.parse(
          params.params_category_filter
        );
        setParamsCategoryFilter(params.params_category_filter);
      }

      if (params.params_refer_type_filter) {
        params.params_refer_type_filter = JSON.parse(
          params.params_refer_type_filter
        );
        setParamsReferTypeFilter(params.params_refer_type_filter);
      }

      if (params?.district_id !== undefined) {
        getDataForFilter(params.district_id);
      }

      if (params.refer_type_id) {
        setReferType(params.refer_type_id);
      }

      setInput({
        ...params
      });
    }

    dispatch(seoAction.getCategoryConfig.request());
    dispatch(seoAction.getPageInitial.request());
    dispatch(seoTypeAction.getSeoTypes.request());

    if (!citiesConfigs) {
      dispatch(cityAction.getCitiesConfig.request());
    }
  }, []);

  useEffect(() => {
    if (paramsCategoryFilter !== null) {
      // Nếu Danh mục cha có value == 0 thì set value cho category_id = 0.
      if (paramsCategoryFilter[0] == 0) {
        setInput({
          ...input,
          category_id: paramsCategoryFilter[0]
        });
        return;
      } else {
        Object.entries(paramsCategoryFilter).forEach(([key, value]) => {
          // lấy danh mục theo cấp từ trên xuống.
          if (value > 0) {
            setInput({
              ...input,
              category_id: paramsCategoryFilter[key]
            });
          }
        });
      }
    }
  }, [paramsCategoryFilter]);

  useEffect(() => {
    if (settingFilter !== null) {
      if (
        settingFilter.has_brand &&
        settingFilter.has_model &&
        refer_types.length > 0
      ) {
        // paramsReferTypeFilter chỉ cần sử dụng khi brand và model điều hiển thị
        let referCode = refer_types.find(
          r => r.id === input?.refer_type_id
        )?.code;
        if (
          paramsReferTypeFilter &&
          (referCode === 'brand' || referCode === 'model')
        ) {
          // Set trị cho refer_id trường hợp có hiển thị brand và model
          if (paramsReferTypeFilter.model_id > 0) {
            setInput({
              ...input,
              refer_id: paramsReferTypeFilter.model_id
            });
          } else if (paramsReferTypeFilter.model_id == 0) {
            setInput({
              ...input,
              refer_id: paramsReferTypeFilter.brand_id
            });
          }
        }
      }
    }
  }, [paramsReferTypeFilter, refer_types, input?.refer_type_id]);

  useEffect(() => {
    if (refer_types.length > 0) {
      let type = refer_types.find(r => r.id == referType)?.code;

      if (type !== undefined && input?.district_id !== undefined) {
        if (input.district_id !== 0) {
          switch (type) {
            case 'street': {
              return setFilter(streetsByDistrictId);
            }
            case 'ward': {
              return setFilter(results);
            }
            case 'project': {
              return setFilter(projects);
            }
            default:
              return setFilter([]);
          }
        }
      }
    }
  }, [referType, refer_types, results, projects, streetsByDistrictId]);

  useEffect(() => {
    if (seo_pages.length > 0) {
      if (input?.page_id === undefined) {
        defaultInput = {
          ...defaultInput,
          page_id: seo_pages[0].id
        };
      }
      setSettingByPageId(
        input?.page_id !== undefined ? input.page_id : seo_pages[0].id
      );
    }
  }, [seo_pages]);

  useEffect(() => {
    if (message) {
      let { type, content } = message;
      if (type) {
        toast(content, { type });
        dispatch(seoAction.cleanMessage());
      }
    }
  }, [message]);

  // Get lại danh sách seos khi delete thành công.
  useEffect(() => {
    if (onDelete) {
      dispatch(seoAction.getSeos.request({ ...input }));
    }
  }, [onDelete]);
  // Chọn Tỉnh/thành và Quận/Huyện, nếu route có city_id, district_id thì
  // set giá trị tương ứng, không thì lấy item đầu tiên.

  useEffect(() => {
    if (citiesConfigs) {
      // Lấy danh sách id Tỉnh/Thành
      cities = [];
      const cityIds = citiesConfigs['0']?.childs || [];
      cityIds.forEach(cityId => {
        cities.push(citiesConfigs[cityId]);
      });

      let defaultCityId = cities[0].id;
      let defaultDistrictId = '';
      if (location.hash) {
        const data = parse(location.hash, { parseNumbers: true });
        defaultCityId = data.city_id;
        defaultDistrictId = data.district_id;
      }

      // Lấy danh sách Quận/Huyện.
      const districts = [];
      const districtIds = citiesConfigs[defaultCityId]?.childs || [];
      if (!defaultDistrictId && districtIds.length > 0) {
        defaultDistrictId = districtIds[0];
      }
      districtIds.forEach(districtId => {
        districts.push(citiesConfigs[districtId]);
      });
      setDistricts(districts);
    }
  }, [citiesConfigs]);

  // Render
  const renderPage = cell => {
    const { original } = cell.row;
    return (
      <Fragment>
        <Typography variant="subtitle2">{original.page_name}</Typography>
        <Typography variant="subtitle2">
          Khu vực:
          <br />
          {citiesConfigs !== undefined && citiesConfigs !== null && (
            <>
              {citiesConfigs[`${original.city_id}`].name}
              {original.city_id > 0
                ? ' - ' + citiesConfigs[`${original.district_id}`].name
                : ''}
            </>
          )}
        </Typography>
      </Fragment>
    );
  };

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

  const RenderIsApprove = ({ cell }) => {
    const { original } = cell.row;
    return original.is_approved ? (
      <CheckIcon fontSize="large" color="success" />
    ) : (
      <CloseIcon fontSize="large" color="error" />
    );
  };

  const columns = [
    {
      Header: '#',
      headerAlign: 'center',
      align: 'center',
      accessor: 'index',
      width: 20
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
      Header: 'Ngày cập nhật',
      width: 70,
      accessor: 'updated',
      Cell: cell => <>{formatDateTime(cell.row.values.updated)}</>
    },
    {
      Header: 'Phê duyệt',
      accessor: 'is_approved',
      headerAlign: 'center',
      align: 'center',
      width: 70,
      Cell: RenderIsApprove
    },
    {
      id: 'commands',
      Header: '',
      Cell: cell => RenderCommand({ cell, dispatch, router })
    }
  ];

  return (
    <>
      <MainContent>
        <Title name="Danh sách SEO" url={{ pathname: '/seos' }} />
        <Paper>
          <div style={{ paddingTop: 15, paddingLeft: 15 }}>
            <Stack spacing={3} direction="row">
              <FormControl sx={{ minWidth: 200 }}>
                <InputLabel size={defaultSize} id="keyword_type_label">
                  Loại từ khóa
                </InputLabel>
                <Select
                  labelId="keyword_type_label"
                  label="Loại từ khóa"
                  sx={defaultSx}
                  size={defaultSize}
                  MenuProps={MenuProps}
                  value={
                    input?.keyword_type !== undefined
                      ? input.keyword_type
                      : 'url'
                  }
                  onChange={handleChange('keyword_type')}
                >
                  {keyword_types.map(keyword_type => (
                    <MenuItem
                      key={keyword_type.value}
                      value={keyword_type.value}
                    >
                      {keyword_type.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                label="Từ khóa"
                sx={{ width: 1100 }}
                size={defaultSize}
                value={input?.keyword !== undefined ? input.keyword : ''}
                onChange={handleChange('keyword')}
              />
            </Stack>
            <br />
            <Stack direction="row" spacing={3}>
              <FormControl sx={{ minWidth: 200 }}>
                <InputLabel size={defaultSize} id="page_id">
                  Trang SEO
                </InputLabel>
                <Select
                  labelId="page_id"
                  label="Trang SEO"
                  sx={defaultSx}
                  size={defaultSize}
                  MenuProps={MenuProps}
                  value={
                    input?.page_id !== undefined && seo_pages.length > 0
                      ? input.page_id
                      : seo_pages.length > 0
                      ? seo_pages[0].id
                      : 0
                  }
                  onChange={handleCategoryFilter()}
                >
                  {seo_pages.length < 1 && (
                    <MenuItem key={0} value={0}>
                      <br />
                    </MenuItem>
                  )}
                  {seo_pages.map(seo_page => (
                    <MenuItem key={seo_page.id} value={seo_page.id}>
                      {seo_page.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl sx={{ minWidth: 200 }}>
                <InputLabel size={defaultSize} id="seo_type_id_label">
                  Loại Seo
                </InputLabel>
                <Select
                  labelId="seo_type_id_label"
                  label="Loại Seo"
                  sx={defaultSx2}
                  size={defaultSize}
                  MenuProps={MenuProps}
                  value={
                    input?.seo_type_id !== undefined ? input.seo_type_id : 0
                  }
                  onChange={handleChange('seo_type_id')}
                >
                  <MenuItem key={0} value={0}>
                    Tất cả
                  </MenuItem>
                  {seoTypes.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl sx={{ minWidth: 200 }}>
                <InputLabel size={defaultSize} id="source_label">
                  Nguồn tạo
                </InputLabel>
                <Select
                  labelId="source_label"
                  label="Nguồn tạo"
                  sx={defaultSx2}
                  size={defaultSize}
                  MenuProps={MenuProps}
                  value={input?.source !== undefined ? input.source : 0}
                  onChange={handleChange('source')}
                >
                  {sources.map(source => (
                    <MenuItem key={source.value} value={source.value}>
                      {source.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl sx={{ minWidth: 200 }}>
                <InputLabel size={defaultSize} id="seo_template_type_label">
                  Loại mẫu Seo
                </InputLabel>
                <Select
                  labelId="seo_template_type_label"
                  label="Loại mẫu Seo"
                  sx={defaultSx2}
                  size={defaultSize}
                  MenuProps={MenuProps}
                  value={
                    input?.seo_template_type !== undefined
                      ? input.seo_template_type
                      : 0
                  }
                  onChange={handleChange('seo_template_type')}
                >
                  {seo_template_types.map(seo_template_type => (
                    <MenuItem
                      key={seo_template_type.value}
                      value={seo_template_type.value}
                    >
                      {seo_template_type.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl sx={{ minWidth: 200 }}>
                <InputLabel size={defaultSize} id="is_active">
                  Trạng thái
                </InputLabel>
                <Select
                  labelId="is_active"
                  label="Trạng thái"
                  sx={defaultSx2}
                  size={defaultSize}
                  MenuProps={MenuProps}
                  value={
                    input?.publish_status !== undefined
                      ? input.publish_status
                      : 0
                  }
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
                <InputLabel size={defaultSize} id="active_approve">
                  Trạng thái phê duyệt
                </InputLabel>
                <Select
                  labelId="active_approve"
                  label="Trạng thái phê duyệt"
                  sx={defaultSx2}
                  size={defaultSize}
                  MenuProps={MenuProps}
                  value={
                    input?.approve_status !== undefined
                      ? input.approve_status
                      : 0
                  }
                  onChange={handleChange('approve_status')}
                >
                  {active_approve.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>
          </div>
          {showCategoryFilter && getCategoryConfig.result !== null && (
            <div style={{ paddingTop: 15, paddingLeft: 15 }}>
              <Stack direction="row" spacing={3}>
                <CategoryFilter
                  data={getCategoryConfig.result}
                  setting={settingFilter}
                  setParams={setParamsCategoryFilter}
                  paramsFilter={paramsCategoryFilter}
                  setParamsReferTypeFilter={setParamsReferTypeFilter}
                />
              </Stack>
            </div>
          )}
          <br />
          <Stack style={{ paddingLeft: 15 }} direction="row" spacing={3}>
            {settingFilter !== null && settingFilter.has_city && (
              <FormControl sx={{ minWidth: 200 }}>
                <InputLabel size={defaultSize} id="city">
                  Tỉnh thành
                </InputLabel>
                <Select
                  labelId="city"
                  label="Tỉnh thành"
                  sx={{ width: 250 }}
                  size={defaultSize}
                  MenuProps={MenuProps}
                  value={
                    input?.city_id !== undefined && cities.length > 0
                      ? input.city_id
                      : 0
                  }
                  onChange={e => {
                    const { value: city_id } = e.target;
                    if (city_id > 0) {
                      const districtIds = citiesConfigs[city_id].childs || [];
                      let districts = [];
                      districtIds.forEach(districtId => {
                        districts.push(citiesConfigs[districtId]);
                      });
                      setDistricts(districts);
                    } else {
                      setDistricts([]);
                    }
                    setInput({
                      ...input,
                      city_id: e.target.value,
                      district_id: 0
                    });
                  }}
                >
                  <MenuItem key="refer_type_id" value={0}>
                    <br />
                  </MenuItem>
                  {cities.map(option => (
                    <MenuItem key={option.id} value={option.id}>
                      {option.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            {settingFilter !== null && settingFilter.has_district && (
              <FormControl sx={{ minWidth: 200 }}>
                <InputLabel size={defaultSize} id="district">
                  Quận/Huyện
                </InputLabel>
                <Select
                  id="districtId"
                  labelId="district"
                  label="Quận/Huyện"
                  sx={defaultSx}
                  size={defaultSize}
                  MenuProps={MenuProps}
                  disabled={districts.length === 0}
                  value={
                    input?.district_id !== undefined && districts.length > 0
                      ? input.district_id
                      : 0
                  }
                  onChange={handleDistrictsChange}
                >
                  <MenuItem key="refer_type_id" value={0}>
                    <br />
                  </MenuItem>
                  {districts.map(option => (
                    <MenuItem key={option.id} value={option.id}>
                      {option.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          </Stack>
          <br />
          <Stack style={{ paddingLeft: 15 }} direction="row" spacing={3}>
            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel size={defaultSize} id="refer_type_id">
                Loại
              </InputLabel>
              <Select
                labelId="refer_type_id"
                label="Loại"
                sx={defaultSx}
                size={defaultSize}
                MenuProps={MenuProps}
                value={
                  input?.refer_type_id !== undefined && refer_types.length > 0
                    ? input.refer_type_id
                    : 0
                }
                onChange={event => {
                  let refer_type_id = event.target.value;
                  setReferType(refer_type_id);

                  setInput({
                    ...input,
                    refer_type_id: refer_type_id,
                    refer_id: 0
                  });
                  setParamsReferTypeFilter(defaultParamsReferTypeFilter);
                }}
              >
                <MenuItem key="refer_type_id" value={0}>
                  <br />
                </MenuItem>
                {refer_types.map(refer_type => (
                  <MenuItem key={refer_type.id} value={refer_type.id}>
                    {refer_type.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {settingFilter !== null && (
              <ReferTypeFilter
                filter={filter}
                referTypeCode={
                  refer_types.find(r => r.id == input?.refer_type_id)?.code
                }
                settingFilter={settingFilter}
                refer_types={refer_types}
                hasDistrictId={districts.length === 0}
                refer_id={input?.refer_id !== undefined ? input.refer_id : 0}
                onChange={handleChange('refer_id')}
                categoryId={input?.category_id}
                params={paramsReferTypeFilter}
                setParams={setParamsReferTypeFilter}
              />
            )}
          </Stack>

          <div
            style={{
              paddingTop: 15,
              paddingLeft: 15,
              paddingBottom: 15
            }}
          >
            <Stack direction="row" spacing={1}>
              <Button
                style={{ marginRight: 15 }}
                variant="contained"
                onClick={e => handlePost(e)}
              >
                Hiển thị
              </Button>

              <Button
                style={{ marginRight: 15 }}
                color="warning"
                variant="contained"
                onClick={e => {
                  e.preventDefault();

                  defaultInput = {
                    ...defaultInput,
                    ...input
                  };

                  let inputCompact = defaultInput;

                  delete inputCompact['params_category_filter'];
                  delete inputCompact['params_refer_type_filter'];

                  router.push(
                    {
                      pathname: '/seos/add',
                      hash: stringify({ ...inputCompact })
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
        </Paper>
        <DataTable
          stickyHeader
          limit={defaultLimit}
          mode="normal"
          loading={loading}
          columns={columns}
          onChange={onPageChange}
          items={seos.items || []}
          page={seos.page}
          pageCount={seos.pageCount}
        />
      </MainContent>
    </>
  );
};

export default Seos;
