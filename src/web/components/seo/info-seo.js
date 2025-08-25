import { parse } from 'query-string';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  brandAction,
  cityAction,
  projectAction,
  seoAction,
  streetAction,
  wardAction
} from 'redux/actions';

function BuildReverseList(array, atrribute, current) {
  if (current[atrribute] == 0) {
    // stop
    return [current];
  }
  const previous = array[current[atrribute]];
  if (previous) {
    const nodes = BuildReverseList(array, atrribute, previous);
    return [...nodes, current];
  }
  return [current];
}

export function InfoSeo({ mode, site_id }) {
  // state

  const dispatch = useDispatch();
  const { getSeo, pageInitial, getCategoryConfig } = useSelector(x => x.seo);

  const { result } = getSeo;
  const { seo_pages, refer_types } = pageInitial;
  const { result: categories } = getCategoryConfig;

  const {
    citiesConfig: { citiesConfigs: cities }
  } = useSelector(state => state.city);

  const { wardById: ward } = useSelector(state => state.ward);
  const {
    getStreet: { street }
  } = useSelector(state => state.street);
  const {
    getProject: { project }
  } = useSelector(state => state.project);

  const { brand, model } = useSelector(state => state.brand);

  // exception function
  function fetchData(p) {
    dispatch(seoAction.getPageInitial.request({ site_id }));
  }

  function fetchDataLevel(code, args) {
    const {
      value,
      has_ward,
      has_street,
      has_project,
      has_brand,
      has_model,
      has_new_ward
    } = args;

    if (has_project && code === 'project') {
      dispatch(projectAction.getProject.request({ id: value }));
    } else if (has_street && code === 'street') {
      dispatch(streetAction.getStreet.request({ id: value }));
    } else if ((has_ward || has_new_ward) && code === 'ward') {
      dispatch(wardAction.getWard.request({ id: value }));
    } else if (has_brand && code === 'brand') {
      dispatch(brandAction.getBrand.request({ id: value }));
    } else if (has_model && code === 'model') {
      dispatch(brandAction.getModel.request({ id: value }));
    }
  }

  const [params, setParams] = useState(() => {
    const {
      id,
      page_id = 0,
      category_id = 0,
      city_id = 0,
      district_id = 0,
      refer_type_id = 0,
      refer_id = 0
    } = parse(location.hash, { parseNumbers: true });

    if (mode === 'add') {
      return {
        id,
        page_id,
        category_id,
        city_id,
        district_id,
        refer_type_id,
        refer_id
      };
    }
    return null;
  });

  const currentSeoPage = useMemo(() => {
    if (seo_pages?.length > 0 && params) {
      return seo_pages.find(x => x.id === params.page_id);
    }
    return null;
  }, [seo_pages, params]);

  const currentCategory = useMemo(() => {
    if (categories && params) {
      if (categories[params.category_id]) {
        return BuildReverseList(
          categories,
          'parent',
          categories[params.category_id]
        );
      }
    }
    return null;
  }, [categories, params]);

  const currentCity = useMemo(() => {
    if (cities && params) {
      return cities[params.city_id];
    }
    return null;
  }, [cities, params]);

  const currentDistrict = useMemo(() => {
    if (cities && params) {
      return cities[params.district_id];
    }
    return null;
  }, [cities, params]);

  const currentReferType = useMemo(() => {
    if (currentSeoPage) {
      return refer_types.find(x => x.id == params.refer_type_id)?.code;
    }
    return null;
  }, [currentSeoPage]);

  // effect

  // when add then fetch immediately
  useEffect(() => {
    params && mode === 'add' && fetchData();
  }, [params]);

  // otherwise fetch before seo
  useEffect(() => {
    if (result) {
      const {
        id,
        page_id,
        category_id,
        city_id,
        district_id,
        refer_type_id,
        refer_id
      } = result;
      setParams({
        id,
        page_id,
        category_id,
        city_id,
        district_id,
        refer_type_id,
        refer_id
      });
      fetchData();
    }
  }, [result]);

  // First time get currentSeoPage

  useEffect(() => {
    if (currentSeoPage) {
      const {
        has_category,
        has_city,
        has_district,
        has_ward,
        has_street,
        has_project,
        has_brand,
        has_model,
        has_new_ward
      } = currentSeoPage;
      if (has_category) {
        dispatch(seoAction.getCategoryConfig.request());
      }
      if (has_city || has_district) {
        dispatch(cityAction.getCitiesConfig.request());
      }

      fetchDataLevel(currentReferType, {
        value: params.refer_id,
        has_ward,
        has_street,
        has_project,
        has_brand,
        has_model,
        has_new_ward
      });
    }
  }, [currentSeoPage]);

  if (!currentSeoPage) return '';

  const labelStyle = { flexBasis: '30%', fontWeight: 650, textAlign: 'right' };
  const contentStyle = { flexBasis: '40%' };
  return (
    <>
      <div style={labelStyle}>Trang</div>
      <div style={contentStyle}>{currentSeoPage?.name}</div>

      {currentCategory && currentSeoPage.has_category && (
        <>
          <div style={labelStyle}>Chuyên mục</div>
          <div style={contentStyle}>
            {currentCategory.map(x => x.name).join(' > ')}
            {/* Bất động sản &gt; Nhà vườn &gt; Bán buôn &gt; hehe */}
          </div>
        </>
      )}

      {currentCity && currentSeoPage.has_city && (
        <>
          <div style={labelStyle}>Đia điểm</div>
          <div style={contentStyle}>
            {currentCity.name}
            {currentDistrict.id > 0 &&
              currentDistrict &&
              currentSeoPage.has_district &&
              ' > ' + currentDistrict.name}
          </div>
        </>
      )}

      {ward && currentReferType === 'ward' && (
        <>
          <div style={labelStyle}>Phường</div>
          <div style={contentStyle}>{ward.name}</div>
        </>
      )}

      {street && currentReferType === 'street' && (
        <>
          <div style={labelStyle}>Đường</div>
          <div style={contentStyle}>{street.name}</div>
        </>
      )}

      {project && currentReferType === 'project' && (
        <>
          <div style={labelStyle}>Dự án</div>
          <div style={contentStyle}>{project.name}</div>
        </>
      )}

      {brand && currentReferType === 'brand' && (
        <>
          <div style={labelStyle}>Hãng xe</div>
          <div style={contentStyle}>{brand.name}</div>
        </>
      )}

      {model && currentReferType === 'model' && (
        <>
          <div style={labelStyle}>Hãng xe</div>
          <div style={contentStyle}>{model[0].name}</div>
          <div style={labelStyle}>Dòng xe</div>
          <div style={contentStyle}>{model[1].name}</div>
        </>
      )}
    </>
  );
}
