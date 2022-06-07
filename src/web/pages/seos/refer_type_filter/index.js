import { FormControl, Select, MenuItem, InputLabel } from '@mui/material';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { brandAction } from 'redux/actions';

const defaultSize = 'small';
const defaultSx = { width: 250 };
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

const renderFilter = (filter, code, name, value, disabled, onChange) => {
  return (
    <FormControl sx={{ minWidth: 200 }}>
      <InputLabel size={defaultSize} id={code}>
        {name}
      </InputLabel>
      <Select
        id={code}
        labelId={code}
        label={name}
        sx={defaultSx}
        size={defaultSize}
        MenuProps={MenuProps}
        value={value}
        disabled={disabled}
        onChange={onChange}
      >
        <MenuItem key={code} value={0}>
          Tất cả
        </MenuItem>
        {code == 'project' && (
          <MenuItem key={-1} value={-1}>
            Chỉ dự án
          </MenuItem>
        )}
        {code == 'ward' && (
          <MenuItem key={-1} value={-1}>
            Chỉ phường
          </MenuItem>
        )}
        {code == 'street' && (
          <MenuItem key={-1} value={-1}>
            Chỉ đường
          </MenuItem>
        )}
        {code == 'brand' && (
          <MenuItem key={-1} value={-1}>
            Chỉ hãng xe
          </MenuItem>
        )}
        {code == 'model' && (
          <MenuItem key={-1} value={-1}>
            Chỉ dòng xe
          </MenuItem>
        )}
        {filter.map(option => (
          <MenuItem key={option.id} value={option.id}>
            {option.name}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};

const ReferTypeFilter = props => {
  const {
    filter,
    referTypeCode,
    settingFilter,
    refer_types,
    hasDistrictId,
    refer_id,
    onChange,
    categoryId,
    setParams,
    params
  } = props;
  const dispatch = useDispatch();
  const { brands, models } = useSelector(state => state.brand);

  useEffect(() => {
    if (params !== null) {
      dispatch(
        brandAction.getModelsByParentId.request({ id: params.brand_id })
      );
    }
  }, []);

  useEffect(() => {
    if (categoryId !== undefined) {
      dispatch(brandAction.getBrandsByParentId.request({ id: categoryId }));
    }
  }, [categoryId]);

  useEffect(() => {
    if (categoryId !== undefined && params?.brand_id !== undefined) {
      dispatch(
        brandAction.getModelsByParentId.request({ id: params.brand_id })
      );
    }
  }, [brands]);

  const handleBrandIdChange = event => {
    let brand_id = event.target.value;

    setParams({
      ...params,
      brand_id: event.target.value,
      model_id: 0
    });
    dispatch(brandAction.getModelsByParentId.request({ id: brand_id }));
  };

  const handleModelIdChange = event => {
    let model_id = event.target.value;
    setParams({
      ...params,
      model_id: model_id
    });
  };

  useEffect(() => {
    console.log(params);
  }, [params]);
  return (
    <>
      {settingFilter.has_project &&
        referTypeCode === 'project' &&
        renderFilter(
          referTypeCode === 'project' ? filter : [],
          referTypeCode,
          refer_types.find(r => r.code == 'project')?.name,
          referTypeCode === 'project' && filter.length > 0 ? refer_id : '',
          hasDistrictId,
          referTypeCode === 'project' ? onChange : () => 0
        )}
      {settingFilter.has_ward &&
        referTypeCode == 'ward' &&
        renderFilter(
          referTypeCode == 'ward' ? filter : [],
          referTypeCode,
          refer_types.find(r => r.code == 'ward')?.name,
          referTypeCode === 'ward' && filter.length > 0 ? refer_id : '',
          hasDistrictId,
          referTypeCode === 'ward' ? onChange : () => 0
        )}
      {settingFilter.has_street &&
        referTypeCode == 'street' &&
        renderFilter(
          referTypeCode == 'street' ? filter : [],
          referTypeCode,
          refer_types.find(r => r.code == 'street')?.name,
          referTypeCode === 'street' && filter.length > 0 ? refer_id : '',
          hasDistrictId,
          referTypeCode === 'street' ? onChange : () => 0
        )}
      {
        // Trường hơp này sử dụng onChange tương tự các field khác để dễ sử lý.
        settingFilter.has_brand &&
          !settingFilter.has_model &&
          referTypeCode == 'brand' &&
          renderFilter(
            referTypeCode == 'brand' ? brands : [],
            referTypeCode,
            refer_types.find(r => r.code == 'brand')?.name,
            referTypeCode === 'brand' ? refer_id : 0,
            false,
            referTypeCode === 'brand' ? onChange : () => 0
          )
      }
      {/* Trường hơp này không dùng props.onChange gì phải xử lý brand_id và model_id cùng lúc */}
      {settingFilter.has_brand &&
        settingFilter.has_model &&
        (referTypeCode === 'brand' || referTypeCode === 'model') &&
        renderFilter(
          brands,
          'brand',
          refer_types.find(r => r.code == 'brand')?.name,
          params?.brand_id !== undefined ? params.brand_id : 0,
          false,
          referTypeCode === 'brand' || referTypeCode === 'model'
            ? handleBrandIdChange
            : () => 0
        )}
      {settingFilter.has_brand &&
        settingFilter.has_model &&
        referTypeCode === 'model' &&
        renderFilter(
          params?.brand_id !== undefined && params?.brand_id > 0 ? models : [],
          'model',
          refer_types.find(r => r.code == 'model')?.name,
          params?.model_id !== undefined ? params.model_id : 0,
          brands.length === 0,
          referTypeCode === 'brand' || referTypeCode === 'model'
            ? handleModelIdChange
            : () => 0
        )}
    </>
  );
};

export default ReferTypeFilter;
