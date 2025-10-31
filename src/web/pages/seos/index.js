import {
  Stack,
  FormControl,
  Typography,
  TextField,
  Dialog
} from '@mui/material';
import {
  CustomButton,
  BackdropLoading,
  SelectFilter,
  SimpleButtonGroup
} from 'components/common';
import { useEffect, useState, Fragment, useRef } from 'react';
import { stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';
import { parse } from 'query-string';
import { BreadCrumb, Page, Box } from 'components/layout/common';
import { useRouter } from 'next/router';
import { cityAction, seoTypeAction } from 'redux/actions';
import { wardAction } from 'redux/actions';
import { seoAction } from 'redux/actions';
import { streetAction } from 'redux/actions';
import { projectAction } from 'redux/actions';
import CategoryFilter from 'components/seo/category-filter';
import ReferTypeFilter from 'components/seo/refer-type-filter';
import { toast } from 'react-toastify';
import SimpleTable from 'components/common/simple-table-design';
import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Close } from '@mui/icons-material';
import { useGetCityName, useIsMobile } from 'hooks';
import Head from 'next/head';
import { MSG_TYPES } from 'utils';
import SeoPopupInfo from 'components/seo/seo-popup-info';
import AddSeoTag from 'components/seo/add-seo-tag';
import { UrlConst } from 'resources';
import { downloadLink } from 'utils/download';
import { wardServices } from 'services';

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: 250 };
const defaultLimit = 20;
const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';

const defaultParamsReferTypeFilter = {
  brand_id: 0,
  model_id: 0
};

const defaultParamsCategoryFilter = {
  0: 0
};

let cities = [];

const is_active = [
  { value: 0, label: 'Tất cả' },
  { value: 1, label: 'Không hiệu lực' },
  { value: 2, label: 'Hiệu lực' }
];

const active_approve = [
  { value: 0, label: 'Tất cả' },
  { value: 1, label: 'Chưa duyệt' },
  { value: 2, label: 'Đã duyệt' }
];

const sources = [
  { value: 0, label: 'Tất cả' },
  { value: 1, label: 'Nhân viên' },
  { value: 2, label: 'Tự động' }
];

const seo_template_types = [
  { value: 0, label: 'Tất cả' },
  { value: 1, label: 'Không kế thừa' },
  { value: 2, label: 'Kế thừa' }
];

const keyword_types = [
  { value: 'url', label: 'Url' },
  { value: 'name', label: 'Name' },
  { value: 'hashurl', label: 'HashUrl' },
  { value: 'urllike', label: 'Url Like' }
];

const site_ids = [
  { value: 1, label: 'Muaban' },
  { value: 2, label: 'Mogi' },
  { value: 3, label: 'Vieclam' }
];

const schema = yup
  .object({
    category_id: yup.number(),
    city_id: yup.number(),
    district_id: yup.number(),
    refer_type_id: yup.number(),
    refer_id: yup.number(),
    seo_type_id: yup.number(),
    source: yup.number(),
    seo_template_type: yup.number(),
    keyword_type: yup.string(),
    keyword: yup.string(),
    site_id: yup.number()
  })
  .required();

const defaultValues = {
  category_id: 0,
  city_id: 0,
  district_id: 0,
  ward_id: 0,
  refer_type_id: 0,
  refer_id: 0,
  seo_type_id: 0,
  source: 0,
  seo_template_type: 0,
  keyword_type: keyword_types[0].value,
  keyword: '',
  page_id: 1,
  active_approve: 0,
  publish_status: 0,
  site_id: site_ids[0].value
};

const Seos = () => {
  const dispatch = useDispatch();
  const isMobile = useIsMobile();
  const getCityName = useGetCityName();
  const router = useRouter();
  let intervalID;
  const [referType, setReferType] = useState('');
  const [filter, setFilter] = useState([]);
  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [oldFilter, setOldFilter] = useState(undefined);
  const [useFilter, setUseFilter] = useState(false);
  const exportStatus = useRef();

  const [showCategoryFilter, setShowCategoryFilter] = useState(false);
  // settingFilter lưu thông tin để ẩn hiện cá thành phần của bộ lọc
  const [settingFilter, setSettingFilter] = useState(null);

  // paramsCategoryFilter lưu thông tin của các cấp danh mục tìm kiếm.
  const [paramsCategoryFilter, setParamsCategoryFilter] = useState(null);

  // paramsReferTypeFilter lưu thông tin của brand_id và model_id trường hợp có hiện thị brand và model.
  const [paramsReferTypeFilter, setParamsReferTypeFilter] = useState(null);

  const {
    pageInitial,
    seos,
    loading,
    message,
    getCategoryConfig,
    applySeo,
    getSeoExportStatus,
    exportSeoData
  } = useSelector(state => state.seo);
  const { seo_pages, refer_types } = pageInitial;
  const {
    citiesConfig: { citiesConfigs }
  } = useSelector(state => state.city);
  const { results } = useSelector(state => state.ward);
  const { streetsByDistrictId } = useSelector(state => state.street);
  const { projects } = useSelector(state => state.project);
  const { seoTypes } = useSelector(state => state.seoType);
  const { publish } = useSelector(state => state.seo);

  const [districts, setDistricts] = useState([]);
  const [wards, setWards] = useState([]);
  const [referTypeCode, setReferTypeCode] = useState('');
  const [showDetail, setShowDetail] = useState(false);
  const [detailSeoId, setDetailSeoId] = useState(null);
  const [siteId, setSiteId] = useState(1);

  const [addSeoTagParams, setAddSeoTagParams] = useState(null);
  const [showAddSeoTag, setShowAddSeoTag] = useState(false);

  const { reset, handleSubmit, watch, setValue, getValues } = useForm({
    defaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  // Function
  const buttonGroup = row => {
    const { id, publish } = row;

    return [
      {
        nameButton: publish ? 'Ẩn' : 'Hiện',
        onClick: () =>
          dispatch(seoAction.publish.request({ id, is_publish: !publish }))
      },
      {
        nameButton: 'Sửa',
        path: { pathname: '/seos/edit', hash: stringify({ id }) },
        isRouter: true
      },
      {
        nameButton: 'Áp dụng',
        onClick: () => dispatch(seoAction.applySeo.request({ id }))
      },
      {
        nameButton: 'FAQ',
        path: { pathname: UrlConst.SeoFAQs, hash: stringify({ seo_id: id }) },
        isRouter: true
      }
    ];
  };

  const RenderCommand = item => {
    const { id } = item;

    return (
      <>
        <Stack direction="row" spacing={2}>
          <CustomButton
            content="Title/description"
            onClick={e => {
              e.preventDefault();
              router.push(
                {
                  pathname: '/seos/title-description/edit',
                  hash: stringify({ id, site_id: getValues('site_id') })
                },
                null,
                { shallow: false }
              );
            }}
          />

          <CustomButton
            content="Chi tiết"
            onClick={() => {
              setDetailSeoId(item.id);
              setShowDetail(true);
            }}
          />

          <SimpleButtonGroup buttonGroup={buttonGroup(item)} />
        </Stack>
      </>
    );
  };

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

  // Handler.
  const handleChange = name => event => {
    setValue(name, event.target.value);
  };

  const handleCategoryFilter = page_id => {
    const values = getValues();
    reset({
      ...values,
      page_id,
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

  const onDistrictsChange = districtId => {
    if (districtId > 0) {
      getDataForFilter(districtId);
    } else {
      setFilter([]);
    }

    setValue('district_id', districtId);
    setValue('refer_id', 0);
  };

  const onWardChange = wardId => {
    setValue('ward_id', wardId);
    setValue('refer_id', wardId);
    let referTypeId = refer_types?.find(r => r.code === 'ward')?.id;
    setValue('refer_type_id', referTypeId);
  };

  const onChangeSite = siteId => {
    if (siteId > 0) {
      dispatch(seoAction.getPageInitial.request({ site_id: siteId }));
      setValue('site_id', siteId);
      setSiteId(siteId);
    }
  };

  const fetchData = (params, offset, limit) => {
    params.offset = offset || 0;
    params.limit = limit;

    router.push(
      {
        pathname: '/seos',
        hash: stringify({
          ...params,
          params_category_filter: JSON.stringify(paramsCategoryFilter),
          params_refer_type_filter: JSON.stringify(paramsReferTypeFilter)
        })
      },
      undefined,
      { shallow: true }
    );
    dispatch(seoAction.getSeos.request({ ...params }));
    dispatch(seoAction.getSeoExportStatus.request({ ...params }));
    if (getSeoExportStatus?.exportStatus != -1) {
      exportStatus.current = getSeoExportStatus?.exportStatus;
    }
  };

  function onPageChange(page) {
    const values = getValues();
    const offset = (page - 1) * defaultLimit;
    setValue('offset', offset);
    fetchData(values, offset, defaultLimit);
  }

  const handleFilterModal = isReset => {
    let params = getValues();
    setUseFilter(true);

    // set default for filters
    if (isReset) {
      reset({ ...defaultValues });
      setSettingByPageId(1);
    } else {
      fetchData(params, 0, defaultLimit);
      setOpenFilterModal(false);
    }
  };

  const handleCloseModal = () => {
    if (!useFilter) {
      // if not apply, undo filters
      undo();
    }
    setOpenFilterModal(false);
    setUseFilter(false);
  };

  const handleOpenModal = () => {
    setOldFilter(getValues());

    setOpenFilterModal(true);
  };

  const undo = () => {
    if (oldFilter) reset(oldFilter);

    setOldFilter(undefined);
  };

  // Effects.

  // Clear state when unmount.
  useEffect(() => {
    return () => dispatch(seoAction.resetStateListPage());
  }, []);

  useEffect(() => {
    const { type, content } = applySeo.message;
    if (content) {
      toast(content, { type });
    }
  }, [applySeo.message]);

  // handle modal
  useEffect(() => {
    // code ẩn modal khi màng hình lớn.
    if (!isMobile) {
      setOpenFilterModal(false);
    }
  }, [isMobile]);

  useEffect(() => {
    if (seo_pages) {
      setValue('page_id', seo_pages[0]?.id);
    }
  }, [seo_pages]);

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
        dispatch(seoAction.getPageInitial.request({ site_id: params.site_id }));
      }

      reset({ ...defaultValues, ...params });
    }

    dispatch(seoAction.getCategoryConfig.request());
    dispatch(seoAction.getPageInitial.request({ site_id: siteId }));
    dispatch(seoTypeAction.getSeoTypes.request());

    if (!citiesConfigs) {
      dispatch(cityAction.getCitiesConfig.request());
    }
  }, []);

  useEffect(() => {
    if (paramsCategoryFilter !== null) {
      // Nếu Danh mục cha có value == 0 thì set value cho category_id = 0.
      if (paramsCategoryFilter[0] == 0) {
        setValue('category_id', paramsCategoryFilter[0]);
        return;
      } else {
        Object.entries(paramsCategoryFilter).forEach(([key, value]) => {
          // lấy danh mục theo cấp từ trên xuống.
          if (value > 0) {
            setValue('category_id', paramsCategoryFilter[key]);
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
        const refer_type_id = watch('refer_type_id');
        // paramsReferTypeFilter chỉ cần sử dụng khi brand và model điều hiển thị
        let referCode = refer_types?.find(r => r.id === refer_type_id)?.code;
        if (
          paramsReferTypeFilter &&
          (referCode === 'brand' || referCode === 'model')
        ) {
          // Set trị cho refer_id trường hợp có hiển thị brand và model
          if (paramsReferTypeFilter.model_id > 0) {
            setValue('refer_id', paramsReferTypeFilter.model_id);
          } else if (paramsReferTypeFilter.model_id == 0) {
            setValue('refer_id', paramsReferTypeFilter.brand_id);
          }
        }
      }
    }
  }, [paramsReferTypeFilter, refer_types, watch('refer_type_id')]);

  useEffect(() => {
    if (refer_types?.length > 0) {
      let type = refer_types?.find(r => r.id == referType)?.code;

      const district_id = getValues('district_id');
      if (type !== undefined && district_id !== undefined) {
        if (district_id !== 0) {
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
      const page_id = getValues('page_id');
      if (page_id === undefined) {
        setValue('page_id', seo_pages[0].id);
      }
      setSettingByPageId(page_id || seo_pages[0].id);
    }
  }, [seo_pages, siteId]);

  useEffect(() => {
    if (message) {
      let { type, content } = message;
      if (type) {
        toast(content, { type });
        dispatch(seoAction.cleanMessage());
      }
    }
  }, [message]);

  useEffect(() => {
    if (exportSeoData.message) {
      let { type, content } = exportSeoData.message;
      if (type) {
        toast(content, { type });
        dispatch(seoAction.cleanMessage());
      }
    }
  }, [exportSeoData.message]);

  useEffect(() => {
    const refer_type_id = getValues('refer_type_id');
    const referTypeCode =
      refer_types?.find(r => r.id == refer_type_id)?.code || '';
    setReferTypeCode(referTypeCode);
  }, [refer_types]);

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

  useEffect(() => {
    const { type, content } = publish.message;
    if (content) {
      toast(content, { type });

      if (type === MSG_TYPES.SUCCESS) {
        const values = getValues();
        fetchData(values, values.offset, defaultLimit);
      }
    }
  }, [publish]);

  useEffect(() => {
    const params = getValues();
    if (getSeoExportStatus.exportStatus !== -1) {
      intervalID = setInterval(() => {
        dispatch(seoAction.getSeoExportStatus.request({ ...params }));
      }, 10000);
      if (exportStatus.current != getSeoExportStatus?.exportStatus) {
        exportStatus.current = getSeoExportStatus?.exportStatus;
      }
      return () => clearInterval(intervalID);
    }
  }, [getSeoExportStatus?.exportStatus]);

  useEffect(() => {
    if (
      getSeoExportStatus?.exportStatus !== undefined &&
      getSeoExportStatus?.exportStatus !== -1
    ) {
      exportStatus.current = getSeoExportStatus?.exportStatus;
    }
  }, [getSeoExportStatus?.exportStatus]);

  const onSubmit = values => {
    fetchData(values, 0, defaultLimit);
  };

  const onCloseDetail = () => {
    setShowDetail(false);
    setDetailSeoId(null);
  };

  const onCloseAddSeoTag = () => {
    setShowAddSeoTag(false);
    setAddSeoTagParams(null);
  };

  const handleDownload = () => {
    const currentParams = getValues();
    if (getSeoExportStatus?.exportStatus == 2) {
      downloadLink(
        IDENTITY_API_URL + 'exports/seos?' + stringify(currentParams),
        'Danh sách SEO.xlsx'
      );
    } else {
      dispatch(seoAction.exportSeoData.request(currentParams));
      dispatch(seoAction.getSeoExportStatus.request({ ...currentParams }));
    }
  };

  const RenderTextButton = () => {
    if (getSeoExportStatus?.exportStatus == 0) {
      return 'Xuất Excel';
    } else if (
      getSeoExportStatus?.exportStatus == 1 ||
      exportStatus.current == 1
    ) {
      return 'Đang xử lý';
    } else {
      return 'Xuất Excel';
    }
  };

  // Render
  const renderPage = item => {
    return (
      <Fragment>
        <Typography variant="subtitle2">{item.page_name}</Typography>
        <Typography variant="subtitle2">
          Khu vực:
          <br />
          <>
            {getCityName(item.city_id)}
            {item.district_id > 0 && ' - ' + getCityName(item.district_id)}
          </>
        </Typography>
      </Fragment>
    );
  };

  const getSiteLabel = value => {
    return site_ids.find(item => item.value === value)?.label || 'Unknown';
  };

  const rendercontent = item => {
    return (
      <Fragment>
        <Typography variant="subtitle2">Url: {item.url}</Typography>
        <Typography variant="subtitle2">Hash url: {item.hash_url}</Typography>
        <Typography variant="subtitle2">Tên: {item.name}</Typography>
        <Typography variant="subtitle2">
          Anchor text: {item.anchor_text}
        </Typography>
        <Typography variant="subtitle2">
          Site: {getSiteLabel(item.site_id)}
        </Typography>
      </Fragment>
    );
  };

  const columns = [
    {
      label: 'STT',
      align: 'center',
      id: 'index',
      minWidth: 20
    },
    {
      id: 'page',
      label: 'Trang',
      minWidth: 170,
      render: item => renderPage(item)
    },
    {
      id: 'url',
      label: 'Url/Hash url/Tên/Anchor text/Site',
      minWidth: 400,
      render: item => rendercontent(item)
    },
    {
      label: 'Hiệu lực',
      minWidth: 70,
      id: 'publish',
      headerAlign: 'center',
      align: 'center',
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
      headerAlign: 'center',
      align: 'center',
      minWidth: 70,
      type: 'checkbox'
    },
    {
      id: 'commands',
      label: 'Thao tác',
      align: 'right',
      render: item => RenderCommand(item)
    }
  ];

  const onReferTypeChange = refer_type_id => {
    setReferType(refer_type_id);

    setValue('refer_type_id', refer_type_id);
    setValue('refer_id', 0);
    setParamsReferTypeFilter(defaultParamsReferTypeFilter);
  };

  const onCityChange = city_id => {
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
    setValue('city_id', city_id);
    setValue('district_id', 0);
  };

  const onCityChangeWithWard = async city_id => {
    if (city_id > 0) {
      const resp = await wardServices.getWardsByCityId({ cityId: city_id });

      if (resp.success) {
        setWards(resp.response);
      } else {
        toast.error(resp.response.message);
      }
    } else {
      setWards([]);
    }
    setValue('city_id', city_id);
    setValue('ward_id', 0);
  };

  const onClickAdd = () => {
    let inputCompact = getValues();

    delete inputCompact['params_category_filter'];
    delete inputCompact['params_refer_type_filter'];

    router.push(
      {
        pathname: '/seos/title-description/add',
        hash: stringify({ ...inputCompact })
      },
      null,
      { shallow: true }
    );
  };

  const onClickAddTag = () => {
    const { page_id, city_id, district_id, category_id, site_id } = getValues();
    setAddSeoTagParams({ page_id, category_id, city_id, district_id, site_id });
    setShowAddSeoTag(true);
  };

  const renderContentMobile = () => {
    return (
      <Stack m={isMobile ? (0, 2) : null}>
        <Stack spacing={defaultSpacing} alignItems={isMobile ? 'center' : null}>
          <Stack
            direction={!isMobile ? 'row' : 'column'}
            spacing={defaultSpacing}
            sx={{ width: '100%' }}
          >
            <SelectFilter
              label="Website"
              value={watch('site_id')}
              onChange={v => onChangeSite(v)}
              dataSource={site_ids}
              sx={!isMobile ? defaultSx : { width: '100%' }}
              size={defaultSize}
            />
            <SelectFilter
              label="Trang SEO"
              value={watch('page_id')}
              onChange={v => handleCategoryFilter(v)}
              dataSource={seo_pages}
              sx={!isMobile ? defaultSx : { width: '100%' }}
              size={defaultSize}
              attribute={{ label: 'name', value: 'id' }}
            />

            <SelectFilter
              label="Loại SEO"
              value={watch('seo_type_id')}
              onChange={v => setValue('seo_type_id', v)}
              dataSource={[{ label: 'Tất cả', value: 0 }, ...seoTypes]}
              sx={!isMobile ? defaultSx : { width: '100%' }}
              size={defaultSize}
            />

            <SelectFilter
              label="Nguồn tạo"
              value={watch('source')}
              onChange={v => setValue('source', v)}
              dataSource={sources}
              sx={!isMobile ? defaultSx : { width: '100%' }}
              size={defaultSize}
            />

            <SelectFilter
              label="Loại mẫu SEO"
              value={watch('seo_template_type')}
              onChange={v => setValue('seo_template_type', v)}
              dataSource={seo_template_types}
              sx={!isMobile ? defaultSx : { width: '100%' }}
              size={defaultSize}
            />
          </Stack>

          <Stack
            direction={!isMobile ? 'row' : 'column'}
            spacing={defaultSpacing}
            sx={{ width: '100%', maxWidth: 1048 }}
          >
            <SelectFilter
              label="Trạng thái"
              value={watch('publish_status')}
              onChange={v => setValue('publish_status', v)}
              dataSource={is_active}
              sx={!isMobile ? defaultSx : { width: '100%' }}
              size={defaultSize}
            />

            <SelectFilter
              label="Trạng thái phê duyệt"
              value={watch('active_approve')}
              onChange={v => setValue('active_approve', v)}
              dataSource={active_approve}
              sx={!isMobile ? defaultSx : { width: '100%' }}
              size={defaultSize}
            />

            {watch('page_id') != 8 && (
              <>
                <SelectFilter
                  label="Loại"
                  value={watch('refer_type_id')}
                  onChange={onReferTypeChange}
                  dataSource={[{ name: '', id: 0 }, ...refer_types]}
                  sx={!isMobile ? defaultSx : { width: '100%' }}
                  size={defaultSize}
                  attribute={{ label: 'name', value: 'id' }}
                />

                {settingFilter !== null && (
                  <ReferTypeFilter
                    filter={filter}
                    referTypeCode={referTypeCode}
                    settingFilter={settingFilter}
                    refer_types={refer_types}
                    hasDistrictId={districts.length === 0}
                    refer_id={watch('refer_id')}
                    onChange={handleChange('refer_id')}
                    categoryId={watch('category_id')}
                    params={paramsReferTypeFilter}
                    setParams={setParamsReferTypeFilter}
                  />
                )}
              </>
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
              />
              {settingFilter !== null && settingFilter.has_city && (
                <SelectFilter
                  label="Tỉnh thành"
                  value={watch('city_id')}
                  onChange={onCityChange}
                  dataSource={[{ name: 'Tất cả', id: 0 }, ...cities]}
                  sx={!isMobile ? defaultSx : { width: '100%' }}
                  size={defaultSize}
                  attribute={{ label: 'name', value: 'id' }}
                />
              )}

              {settingFilter !== null && settingFilter.has_district && (
                <SelectFilter
                  label="Quận/Huyện"
                  value={watch('district_id')}
                  onChange={onDistrictsChange}
                  dataSource={[{ name: 'Tất cả', id: 0 }, ...districts]}
                  disabled={districts.length == 0}
                  sx={!isMobile ? defaultSx : { width: '100%' }}
                  size={defaultSize}
                  attribute={{ label: 'name', value: 'id' }}
                />
              )}
            </Stack>
          )}

          {settingFilter !== null &&
            settingFilter.has_city &&
            watch('page_id') == 8 && (
              <Stack
                direction={!isMobile ? 'row' : 'column'}
                spacing={defaultSpacing}
                mb={2}
                sx={{ width: '100%' }}
              >
                <SelectFilter
                  label="Tỉnh thành"
                  value={watch('city_id')}
                  onChange={onCityChangeWithWard}
                  dataSource={[{ name: 'Tất cả', id: 0 }, ...cities]}
                  sx={!isMobile ? defaultSx : { width: '100%' }}
                  size={defaultSize}
                  attribute={{ label: 'name', value: 'id' }}
                />
                {settingFilter.has_new_ward && (
                  <SelectFilter
                    label="Phường xã"
                    value={watch('ward_id')}
                    onChange={onWardChange}
                    disabled={wards.length == 0}
                    dataSource={[{ name: 'Tất cả', id: 0 }, ...wards]}
                    sx={!isMobile ? defaultSx : { width: '100%' }}
                    size={defaultSize}
                    attribute={{ label: 'name', value: 'id' }}
                  />
                )}
              </Stack>
            )}

          <Stack
            direction={isMobile ? 'row' : 'column'}
            spacing={defaultSpacing}
            justifyContent="center"
          >
            <CustomButton
              content="Xóa bộ lọc"
              hidden={!isMobile}
              onClick={() => handleFilterModal(true)}
            />
            <CustomButton
              content="Tìm kiếm"
              theme="buttonSearchSm"
              hidden={!isMobile}
              onClick={() => {
                handleFilterModal(false);
              }}
            />
          </Stack>
        </Stack>
      </Stack>
    );
  };

  return (
    <>
      <Head>
        <title>Danh sách SEO</title>
      </Head>
      <Page
        BreadcrumbRender={<BreadCrumb options={[{ label: 'Danh sách SEO' }]} />}
      >
        <Stack spacing={2} mb={3} direction="row" flexWrap>
          <CustomButton
            content="Thêm mới"
            theme="buttonCreateSm"
            onClick={onClickAdd}
          />
          <CustomButton
            content="Thêm mới Tag"
            theme="buttonCreateSm"
            onClick={onClickAddTag}
          />
        </Stack>

        <BackdropLoading loading={loading} />

        <Box fullWidth>
          <form onSubmit={handleSubmit(onSubmit)}>
            {isMobile ? (
              <Dialog
                fullWidth
                open={openFilterModal}
                onClose={handleCloseModal}
              >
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
                {renderContentMobile()}
              </Dialog>
            ) : (
              <>{renderContentMobile()}</>
            )}

            <Stack
              direction={!isMobile ? 'row' : 'column'}
              spacing={defaultSpacing}
            >
              <SelectFilter
                label="Loại từ khóa"
                value={watch('keyword_type')}
                onChange={v => setValue('keyword_type', v)}
                dataSource={keyword_types}
                sx={!isMobile ? defaultSx : { width: '100%' }}
                size={defaultSize}
              />

              <FormControl sx={!isMobile ? defaultSx : { width: '100%' }}>
                <TextField
                  label="Từ khóa"
                  size={defaultSize}
                  value={watch('keyword')}
                  onChange={handleChange('keyword')}
                />
              </FormControl>
              <Stack direction="row" gap={2}>
                <CustomButton
                  content="Bộ lọc"
                  theme="buttonFilterSm"
                  hidden={!isMobile}
                  onClick={() => handleOpenModal()}
                  showOnlyStartIcon={isMobile}
                />

                <CustomButton
                  type="submit"
                  content="Tìm kiếm"
                  theme="buttonSearchSm"
                  showOnlyStartIcon={isMobile}
                />
                <CustomButton
                  width={'max-content'}
                  sx={
                    getSeoExportStatus?.exportStatus == 2 ||
                    exportStatus.current == 2
                      ? {
                          backgroundColor: 'red',
                          color: '#FFFFFF !important',
                          '&:hover': {
                            backgroundColor: '#AA3C3C'
                          }
                        }
                      : { color: '#FFFFFF !important' }
                  }
                  onClick={handleDownload}
                  disabled={!seos?.items.length > 0}
                  content={RenderTextButton()}
                />
              </Stack>
            </Stack>
          </form>
        </Box>

        <Box fullWidth isPadding={false} style={{ marginBottom: -12 }}>
          <SimpleTable
            columns={columns}
            rows={seos.items || []}
            limit={defaultLimit}
            total={seos.total}
            page={seos.page}
            count={seos.pageCount}
            onPageChange={onPageChange}
          />
        </Box>

        <SeoPopupInfo
          open={showDetail}
          id={detailSeoId}
          onClose={onCloseDetail}
        />

        <AddSeoTag
          open={showAddSeoTag}
          onClose={onCloseAddSeoTag}
          data={addSeoTagParams}
          categoriesConfig={getCategoryConfig.result || []}
          paramsCategoryFilter={paramsCategoryFilter}
          settingFilter={settingFilter}
          cities={cities}
          districts={districts}
        />
      </Page>
    </>
  );
};

export default Seos;
