import {
  Stack,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  Dialog
} from '@mui/material';
import {
  CustomButton,
  BackdropLoading,
  SimpleTable,
  Confirmation,
  SimpleButtonGroup
} from 'components/common';
import { Box, Page, BreadCrumb } from 'components/layout/common';
import { useEffect, useState, Fragment } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { stringify } from 'query-string';
import { parse } from 'query-string';
import { useRouter } from 'next/router';
import Head from 'next/head';
import {
  cityAction,
  wardAction,
  seoTemplateAction,
  streetAction,
  projectAction
} from 'redux/actions';
import { Close } from '@mui/icons-material';
import { useIsMobile } from 'hooks';
import ReferTypeFilter from 'components/seo/refer-type-filter';
import CategoryFilter from 'components/seo/category-filter';
import { UrlConst } from 'resources';
import { wardServices } from 'services';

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
const defaultSpacing = 2;
const defaultSx = { width: 250 };
const defaultParamsReferTypeFilter = {
  brand_id: 0,
  model_id: 0
};

const defaultParamsCategoryFilter = {
  0: 0
};

let cities = [];
const defaultLimit = 20;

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

const city_data = [
  {
    value: 0,
    label: 'Tất cả'
  },
  {
    value: -1,
    label: 'Không có tỉnh thành'
  }
];

const district_data = [
  {
    value: 0,
    label: 'Tất cả'
  },
  {
    value: -1,
    label: 'Không có quận huyện'
  }
];

const ward_data = [
  {
    value: 0,
    label: 'Tất cả'
  },
  {
    value: -1,
    label: 'Không có phường xã'
  }
];

const refer_type_data = [
  {
    value: 0,
    label: 'Tất cả'
  },
  {
    value: -1,
    label: 'Không có loại'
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

const site_ids = [
  { value: 1, label: 'Muaban' },
  { value: 3, label: 'Vieclam' }
];

let defaultInput = {
  category_id: 0,
  city_id: 0,
  district_id: 0,
  refer_type_id: 0,
  refer_id: 0,
  site_id: 1,
  ward_id: 0
};

const Seo = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const isMobile = useIsMobile();

  const [input, setInput] = useState({});
  const [referType, setReferType] = useState('');
  const [filter, setFilter] = useState([]);
  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [idToDelete, setIdToDelete] = useState(null);

  const [showCategoryFilter, setShowCategoryFilter] = useState(false);
  // settingFilter lưu thông tin để ẩn hiện cá thành phần của bộ lọc
  const [settingFilter, setSettingFilter] = useState(null);

  // paramsCategoryFilter lưu thông tin của các cấp danh mục tìm kiếm.
  const [paramsCategoryFilter, setParamsCategoryFilter] = useState(null);

  // paramsReferTypeFilter lưu thông tin của brand_id và model_id trường hợp có hiện thị brand và model.
  const [paramsReferTypeFilter, setParamsReferTypeFilter] = useState(null);
  const [siteId, setSiteId] = useState(1);

  const {
    pageInitial,
    seoTemplates,
    loading,
    message,
    getCategoryConfig,
    onDelete
  } = useSelector(state => state.seoTemplate);
  const { seo_pages, refer_types } = pageInitial;
  const {
    citiesConfig: { citiesConfigs }
  } = useSelector(state => state.city);
  const { results } = useSelector(state => state.ward);
  const { streetsByDistrictId } = useSelector(state => state.street);
  const { projects } = useSelector(state => state.project);
  const [districts, setDistricts] = useState([]);
  const [wards, setWards] = useState([]);
  const [disable, setDisable] = useState(true);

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
    let setting = seo_pages?.find(p => p.id == pageId);

    setShowCategoryFilter(setting?.has_category ?? false);
    setSettingFilter({
      ...setting
    });
  };

  const onDeleteId = id => {
    setOpenConfirmation(true);
    setIdToDelete(id);
  };

  const onConfirmDelete = id => {
    setOpenConfirmation(false);
    dispatch(seoTemplateAction.deleteSeoTemplate.request({ id: id }));
  };

  const onCancelDelete = () => {
    setOpenConfirmation(false);
    setIdToDelete(null);
  };

  // Handler.
  const handleChange = value => event => {
    setInput({ ...input, [value]: event.target.value });

    if (value === 'site_id') {
      dispatch(
        seoTemplateAction.getPageInitial.request({
          v: 20240617,
          site_id: event.target.value
        })
      );
      setSiteId(event.target.value);
    }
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
    let referTypeCode = refer_types?.find(
      r => r.id == input?.refer_type_id
    )?.code;
    if (referTypeCode !== 'brand' && referTypeCode !== 'model') {
      setInput({
        ...input,
        district_id: event.target.value,
        refer_id: 0
      });
    } else {
      setInput({
        ...input,
        district_id: event.target.value
      });
    }
  };

  const handleWardsChange = event => {
    const wardId = event.target.value;
    setInput({
      ...input,
      ward_id: wardId,
      refer_id: wardId,
      refer_type_id: refer_types?.find(r => r.code == 'ward')?.id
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
        pathname: '/seos-templates',
        hash: stringify({
          ...defaultInput,
          params_category_filter: JSON.stringify(paramsCategoryFilter),
          params_refer_type_filter: JSON.stringify(paramsReferTypeFilter)
        })
      },
      undefined,
      { shallow: true }
    );
    dispatch(seoTemplateAction.getSeoTemplates.request({ ...defaultInput }));
  };

  const onPageChange = page => {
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
      if (params.site_id) {
        dispatch(
          seoTemplateAction.getPageInitial.request({ site_id: params.site_id })
        );
        setSiteId(params.site_id);
      }

      setInput({
        ...params
      });
    }

    dispatch(seoTemplateAction.getCategoryConfig.request());
    dispatch(seoTemplateAction.getPageInitial.request({ site_id: 1 }));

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
          category_id: paramsCategoryFilter[0],
          refer_id: 0
        });
        return;
      } else {
        Object.entries(paramsCategoryFilter).forEach(([key, value]) => {
          // lấy danh mục theo cấp từ trên xuống.
          if (value > 0 || value == -1) {
            if (value == -1) {
              setInput({
                ...input,
                include_subcategory: true
              });
            } else {
              setInput({
                ...input,
                category_id: paramsCategoryFilter[key],
                include_subcategory: false
              });
            }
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
        refer_types?.length > 0
      ) {
        // paramsReferTypeFilter chỉ cần sử dụng khi brand và model điều hiển thị
        let referCode = refer_types?.find(
          r => r.id === input?.refer_type_id
        )?.code;
        if (paramsReferTypeFilter && referCode === 'model') {
          // Set trị cho refer_id trường hợp có hiển thị brand và model
          setInput({
            ...input,
            refer_id: paramsReferTypeFilter.model_id
          });
        }
      }
    }
  }, [paramsReferTypeFilter, refer_types, input?.refer_type_id]);

  useEffect(() => {
    if (refer_types?.length > 0) {
      let type = refer_types?.find(r => r.id == referType)?.code;

      if (type !== undefined && input?.district_id !== undefined) {
        if (input.district_id > 0) {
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
    if (seo_pages?.length > 0) {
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
        dispatch(seoTemplateAction.cleanMessage());
      }
    }
  }, [message]);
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
      // setDistricts(districts);
    }
  }, [citiesConfigs]);

  useEffect(() => {
    if (onDelete) {
      dispatch(seoTemplateAction.getSeoTemplates.request({ ...input }));
    }
  }, [onDelete]);

  // handle modal, Confirmation
  useEffect(() => {
    if (!isMobile) {
      setOpenConfirmation(false);
      setOpenFilterModal(false);
    }
  }, [isMobile]);

  useEffect(() => {
    if (seo_pages) {
      setInput({ ...input, page_id: seo_pages[0]?.id });
    }
  }, [seo_pages]);
  // Render
  const renderPage = item => {
    return (
      <Fragment>
        <Typography variant="subtitle2">{item.page_name}</Typography>
        <Typography variant="subtitle2">
          Khu vực:
          <br />
          {citiesConfigs !== undefined && citiesConfigs !== null && (
            <>
              {citiesConfigs[`${item.city_id}`]?.name}
              {item.city_id > 0
                ? ' - ' + citiesConfigs[`${item.district_id}`]?.name
                : ''}
            </>
          )}
        </Typography>
      </Fragment>
    );
  };

  const renderInfo = item => {
    return (
      <Fragment>
        <Typography variant="subtitle2">Heading: {item.head_title}</Typography>
        <Typography variant="subtitle2">Title: {item.title}</Typography>
        <Typography variant="subtitle2">
          Description: {item.description}
        </Typography>
        <Typography variant="subtitle2">Keyword: {item.keyword}</Typography>
      </Fragment>
    );
  };

  const renderCommand = ({ item, dispatch, router, siteId }) => {
    const { id } = item;
    return (
      <>
        <Stack
          direction="row"
          spacing={defaultSpacing}
          justifyContent="flex-end"
        >
          <CustomButton
            content="Sửa"
            onClick={e => {
              e.preventDefault();
              router.push(
                {
                  pathname: '/seos-templates/edit',
                  hash: stringify({ id, site_id: siteId })
                },
                null,
                { shallow: false }
              );
            }}
          />

          <CustomButton
            content="FAQ"
            onClick={() => {
              router.push(
                {
                  pathname: UrlConst.SeoFAQs,
                  hash: stringify({ seo_template_id: id })
                },
                null,
                { shallow: false }
              );
            }}
          />

          <SimpleButtonGroup
            buttonGroup={[{ nameButton: 'Xóa', onClick: () => onDeleteId(id) }]}
          />
        </Stack>
      </>
    );
  };

  const renderContent = () => {
    return (
      <Stack m={isMobile ? (0, 2) : null}>
        <Stack
          direction={!isMobile ? 'row' : 'column'}
          spacing={defaultSpacing}
          mb={2}
        >
          <FormControl sx={!isMobile ? defaultSx : { width: '100%' }}>
            <InputLabel id="site_id">Website</InputLabel>
            <Select
              labelId="site_id"
              label="Website"
              size={defaultSize}
              MenuProps={MenuProps}
              value={input?.site_id !== undefined ? input.site_id : 1}
              onChange={handleChange('site_id')}
            >
              {site_ids.map(option => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl sx={!isMobile ? defaultSx : { width: '100%' }}>
            <InputLabel id="page_id">Trang SEO</InputLabel>
            <Select
              labelId="page_id"
              label="Trang SEO"
              size={defaultSize}
              MenuProps={MenuProps}
              value={
                input?.page_id !== undefined && seo_pages?.length > 0
                  ? input.page_id
                  : seo_pages?.length > 0
                  ? seo_pages[0].id
                  : 0
              }
              onChange={handleCategoryFilter()}
            >
              {seo_pages?.length < 1 && (
                <MenuItem key={0} value={0}>
                  <br />
                </MenuItem>
              )}
              {seo_pages?.map(seo_page => (
                <MenuItem key={seo_page.id} value={seo_page.id}>
                  {seo_page.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {!isMobile ? (
            <>
              <FormControl sx={!isMobile ? defaultSx : { width: '100%' }}>
                <InputLabel id="is_active">Trạng thái</InputLabel>
                <Select
                  labelId="is_active"
                  label="Trạng thái"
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
              <FormControl sx={!isMobile ? defaultSx : { width: '100%' }}>
                <InputLabel id="active_approve">
                  Trạng thái phê duyệt
                </InputLabel>
                <Select
                  labelId="active_approve"
                  label="Trạng thái phê duyệt"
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
            </>
          ) : (
            ''
          )}
        </Stack>
        {showCategoryFilter && getCategoryConfig.result !== null && (
          <Stack
            direction={!isMobile ? 'row' : 'column'}
            spacing={defaultSpacing}
            mb={2}
            sx={{ width: '100%' }}
          >
            <CategoryFilter
              data={getCategoryConfig.result}
              setting={settingFilter}
              setParams={setParamsCategoryFilter}
              paramsFilter={paramsCategoryFilter}
              setParamsReferTypeFilter={setParamsReferTypeFilter}
              isWidthMobile={isMobile}
            />
            {settingFilter !== null && settingFilter.has_city && (
              <FormControl sx={!isMobile ? defaultSx : { width: '100%' }}>
                <InputLabel id="city">Tỉnh thành</InputLabel>
                <Select
                  labelId="city"
                  label="Tỉnh thành"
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
                    setFilter([]);
                    let referTypeCode = refer_types?.find(
                      r => r.id == input?.refer_type_id
                    )?.code;
                    if (
                      referTypeCode !== 'brand' &&
                      referTypeCode !== 'model'
                    ) {
                      // Trường hợp thay đổi city nếu không phải refer_type không phải brand hoặc model thì cập nhật lại refer_id = 0
                      setInput({
                        ...input,
                        city_id: e.target.value,
                        district_id: 0,
                        refer_id: 0
                      });
                    } else {
                      setInput({
                        ...input,
                        city_id: e.target.value,
                        district_id: 0
                      });
                    }
                  }}
                >
                  {city_data.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                  {cities.map(option => (
                    <MenuItem key={option.id} value={option.id}>
                      {option.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            {settingFilter !== null && settingFilter.has_district && (
              <FormControl sx={!isMobile ? defaultSx : { width: '100%' }}>
                <InputLabel id="district">Quận/Huyện</InputLabel>
                <Select
                  id="districtId"
                  labelId="district"
                  label="Quận/Huyện"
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
                  {district_data.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                  {districts.map(option => (
                    <MenuItem key={option.id} value={option.id}>
                      {option.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          </Stack>
        )}

        {settingFilter !== null &&
          settingFilter.has_city &&
          input.page_id == 8 && (
            <Stack
              direction={!isMobile ? 'row' : 'column'}
              spacing={defaultSpacing}
              mb={2}
              sx={{ width: '100%' }}
            >
              <FormControl sx={!isMobile ? defaultSx : { width: '100%' }}>
                <InputLabel id="city">Tỉnh thành</InputLabel>
                <Select
                  labelId="city"
                  label="Tỉnh thành"
                  size={defaultSize}
                  MenuProps={MenuProps}
                  value={
                    input?.city_id !== undefined && cities.length > 0
                      ? input.city_id
                      : 0
                  }
                  onChange={async e => {
                    const { value: city_id } = e.target;
                    if (city_id > 0) {
                      const resp = await wardServices.getWardsByCityId({
                        cityId: city_id
                      });

                      if (resp.success) {
                        setWards(resp.response);
                      } else {
                        toast.error(resp.response.message);
                      }
                    } else {
                      setWards([]);
                    }
                    setFilter([]);
                    let referTypeCode = refer_types?.find(
                      r => r.id == input?.refer_type_id
                    )?.code;
                    if (
                      referTypeCode !== 'brand' &&
                      referTypeCode !== 'model'
                    ) {
                      // Trường hợp thay đổi city nếu không phải refer_type không phải brand hoặc model thì cập nhật lại refer_id = 0
                      setInput({
                        ...input,
                        city_id: e.target.value,
                        ward_id: 0,
                        refer_id: 0
                      });
                    } else {
                      setInput({
                        ...input,
                        city_id: e.target.value,
                        ward_id: 0
                      });
                    }
                  }}
                >
                  {city_data.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                  {cities.map(option => (
                    <MenuItem key={option.id} value={option.id}>
                      {option.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {settingFilter.has_new_ward && (
                <FormControl sx={!isMobile ? defaultSx : { width: '100%' }}>
                  <InputLabel id="ward">Phường xã</InputLabel>
                  <Select
                    id="wardId"
                    labelId="ward"
                    label="Phường xã"
                    size={defaultSize}
                    MenuProps={MenuProps}
                    disabled={wards.length === 0}
                    value={
                      input?.ward_id !== undefined && wards.length > 0
                        ? input.ward_id
                        : 0
                    }
                    onChange={handleWardsChange}
                  >
                    {ward_data.map(option => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                    {wards.map(option => (
                      <MenuItem key={option.id} value={option.id}>
                        {option.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            </Stack>
          )}

        {input.page_id != 8 && (
          <Stack direction="row" spacing={defaultSpacing} mb={2}>
            <FormControl sx={!isMobile ? defaultSx : { width: '100%' }}>
              <InputLabel id="refer_type_id">Loại</InputLabel>
              <Select
                labelId="refer_type_id"
                label="Loại"
                size={defaultSize}
                MenuProps={MenuProps}
                value={
                  input?.refer_type_id !== undefined && refer_types?.length > 0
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
                {refer_type_data.map(option => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
                {refer_types?.map(refer_type => (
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
                  refer_types?.find(r => r.id == input?.refer_type_id)?.code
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
        )}

        {isMobile ? (
          <Stack
            direction={!isMobile ? 'row' : 'column'}
            spacing={defaultSpacing}
            mb={2}
          >
            <FormControl sx={!isMobile ? defaultSx : { width: '100%' }}>
              <InputLabel id="is_active">Trạng thái</InputLabel>
              <Select
                labelId="is_active"
                label="Trạng thái"
                size={defaultSize}
                MenuProps={MenuProps}
                value={
                  input?.publish_status !== undefined ? input.publish_status : 0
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

            <FormControl sx={!isMobile ? defaultSx : { width: '100%' }}>
              <InputLabel id="active_approve">Trạng thái phê duyệt</InputLabel>
              <Select
                labelId="active_approve"
                label="Trạng thái phê duyệt"
                size={defaultSize}
                MenuProps={MenuProps}
                value={
                  input?.approve_status !== undefined ? input.approve_status : 0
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
        ) : (
          ''
        )}

        <Stack direction="row" justifyContent="center" spacing={defaultSpacing}>
          <CustomButton
            content="Xóa bộ lọc"
            hidden={!isMobile}
            onClick={e => handleFilterModal(e, true)}
          />
          <CustomButton
            content="Tìm kiếm"
            theme="buttonSearchSm"
            hidden={!isMobile}
            onClick={e => handleFilterModal(e, false)}
          />
        </Stack>
      </Stack>
    );
  };

  const columns = [
    {
      label: 'STT',
      align: 'center',
      id: 'index'
    },
    {
      id: 'page',
      label: 'Trang',
      minWidth: 150,
      render: item => renderPage(item)
    },
    {
      id: 'info',
      label: 'Heading/Title/Description/Keyword',
      minWidth: 400,
      render: item => renderInfo(item)
    },
    {
      label: 'Hiệu lực',
      minWidth: 70,
      id: 'publish',
      type: 'checkbox'
    },
    {
      label: 'Ngày cập nhật',
      minWidth: 70,
      id: 'updated',
      type: 'datetime'
    },
    {
      label: 'Phê duyệt',
      id: 'is_approved',
      minWidth: 70,
      type: 'checkbox'
    },
    {
      label: 'Xem thêm',
      id: 'is_view_more',
      minWidth: 70,
      type: 'checkbox'
    },
    {
      id: 'commands',
      label: 'Thao tác',
      align: 'right',
      render: item => renderCommand({ item, dispatch, router, siteId })
    }
  ];

  const handleAdd = e => {
    e.preventDefault();

    defaultInput = {
      ...defaultInput,
      ...input,
      city_id: input.city_id !== -1 ? input.city_id : 0,
      district_id: input.district_id !== -1 ? input.district_id : 0,
      refer_id: input.refer_id !== -1 ? input.refer_id : 0
    };

    let inputCompact = defaultInput;

    delete inputCompact['params_category_filter'];
    delete inputCompact['params_refer_type_filter'];

    router.push(
      {
        pathname: '/seos-templates/add',
        hash: stringify({ ...inputCompact })
      },
      null,
      { shallow: true }
    );
  };

  const handleCloseModal = () => {
    setOpenFilterModal(false);
  };

  const handleOpenModal = () => {
    setOpenFilterModal(true);
  };
  // handle filter when open popup
  const handleFilterModal = (e, useDefault) => {
    // set default for filters
    if (useDefault) {
      setSettingByPageId(1);
      setInput({ ...defaultInput, page_id: 1 });
    }
    // setUseFilter(true);
    if (!useDefault) {
      handlePost(e);
      setOpenFilterModal(false);
    }
  };
  return (
    <>
      <Head>
        <title>Title/Description</title>
      </Head>
      <BackdropLoading loading={loading} />
      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Title/Description' }]} />
        }
      >
        <CustomButton
          content="Thêm mới"
          theme="buttonCreateSm"
          onClick={e => handleAdd(e)}
          sx={{ marginBottom: '10px' }}
        />
        <Box fullWidth>
          {isMobile ? (
            <Dialog fullWidth open={openFilterModal} onClose={handleCloseModal}>
              <Stack
                direction="row"
                justifyContent="space-between"
                padding={2}
                alignItems="center"
                marginLeft={2}
              >
                <h2>Bộ lọc</h2>
                <Close onClick={handleCloseModal} />
              </Stack>
              {renderContent()}
            </Dialog>
          ) : (
            <>{renderContent()}</>
          )}
          <Stack
            direction="row"
            gap={2}
            alignItems="center"
            justifyContent={isMobile ? 'center' : 'flex-start'}
          >
            <CustomButton
              content="Bộ lọc"
              theme="buttonFilterSm"
              onClick={() => handleOpenModal()}
              showOnlyStartIcon={isMobile}
              hidden={!isMobile}
            />
            <CustomButton
              content="Tìm kiếm"
              theme="buttonSearchSm"
              onClick={e => handlePost(e)}
              showOnlyStartIcon={isMobile}
            />
          </Stack>
        </Box>
      </Page>
      <Box
        isPadding={false}
        fullWidth
        style={{ marginBottom: -10, overflow: 'visible' }}
      >
        <SimpleTable
          columns={columns}
          onPageChange={onPageChange}
          rows={seoTemplates.items || []}
          page={seoTemplates.page}
          count={seoTemplates.pageCount}
          total={seoTemplates.total}
        />

        {/* Confirmations */}
        <Confirmation
          title="Xác nhận xóa"
          content="Bạn chắc chắn muốn xóa chứ?"
          open={openConfirmation}
          data={idToDelete}
          onConfirm={onConfirmDelete}
          onCancel={onCancelDelete}
        />
      </Box>
    </>
  );
};

export default Seo;
