/* eslint-disable react-hooks/rules-of-hooks */
import { FormControl, Select, MenuItem, InputLabel } from '@mui/material';
import { useIsMobile } from 'hooks';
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
  const isMobile = useIsMobile();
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
  const renderFilter = (filter, code, name, value, disabled, onChange) => {
    return (
      <FormControl sx={!isMobile ? defaultSx : { width: '100%' }}>
        <InputLabel id={code}>{name}</InputLabel>
        <Select
          id={code}
          labelId={code}
          label={name}
          size={defaultSize}
          MenuProps={MenuProps}
          value={value}
          disabled={disabled}
          onChange={onChange}
        >
          {code !== 'brand_model' && (
            <MenuItem key={code} value={0}>
              Tất cả
            </MenuItem>
          )}

          {code == 'project' && (
            <MenuItem key={-1} value={-1}>
              Không có dự án
            </MenuItem>
          )}
          {code == 'ward' && (
            <MenuItem key={-1} value={-1}>
              Không có phường
            </MenuItem>
          )}
          {code == 'street' && (
            <MenuItem key={-1} value={-1}>
              Không có đường
            </MenuItem>
          )}
          {code == 'brand' && (
            <MenuItem key={-1} value={-1}>
              Không có hãng xe
            </MenuItem>
          )}
          {code == 'model' && (
            <MenuItem key={-1} value={-1}>
              Không có dòng xe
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

  return (
    <>
      {settingFilter.has_project &&
        referTypeCode === 'project' &&
        renderFilter(
          filter,
          referTypeCode,
          refer_types.find(r => r.code === 'project')?.name,
          refer_id,
          hasDistrictId,
          onChange
        )}
      {settingFilter.has_ward &&
        referTypeCode === 'ward' &&
        renderFilter(
          filter,
          referTypeCode,
          refer_types.find(r => r.code === 'ward')?.name,
          refer_id,
          hasDistrictId,
          onChange
        )}
      {settingFilter.has_street &&
        referTypeCode === 'street' &&
        renderFilter(
          filter,
          referTypeCode,
          refer_types.find(r => r.code == 'street')?.name,
          refer_id,
          hasDistrictId,
          onChange
        )}
      {
        // Trường hơp này sử dụng onChange tương tự các field khác để dễ sử lý.
        settingFilter.has_brand &&
          !settingFilter.has_model &&
          referTypeCode === 'brand' &&
          renderFilter(
            brands,
            referTypeCode,
            refer_types.find(r => r.code == 'brand')?.name,
            refer_id,
            false,
            onChange
          )
      }
      {/* Trường hơp này không dùng props.onChange gì phải xử lý brand_id và model_id cùng lúc */}
      {settingFilter.has_brand &&
        settingFilter.has_model &&
        referTypeCode === 'brand' &&
        renderFilter(
          brands,
          referTypeCode,
          refer_types.find(r => r.code == 'brand')?.name,
          refer_id,
          false,
          onChange
        )}
      {settingFilter.has_brand &&
        settingFilter.has_model &&
        referTypeCode === 'model' &&
        renderFilter(
          brands,
          'brand_model',
          refer_types.find(r => r.code == 'brand')?.name,
          params?.brand_id !== undefined ? params.brand_id : 0,
          brands.length === 0,
          handleBrandIdChange
        )}

      {settingFilter.has_brand &&
        settingFilter.has_model &&
        referTypeCode === 'model' &&
        renderFilter(
          params?.brand_id !== undefined && params?.brand_id > 0 ? models : [],
          'model',
          refer_types.find(r => r.code == 'model')?.name,
          params?.model_id !== undefined ? params.model_id : 0,
          false,
          handleModelIdChange
        )}
    </>
  );
};

export default ReferTypeFilter;
