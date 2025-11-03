import { yupResolver } from '@hookform/resolvers/yup';
import {
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormGroup,
  InputAdornment,
  Stack,
  TextField
} from '@mui/material';
import { ComboBox, CustomButton, SelectFilter } from 'components/common';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { seoAction } from 'redux/actions';
import { MSG_TYPES } from 'utils';
import * as yup from 'yup';
import CategoryFilter from './category-filter';

const defaultSize = 'small';
const defaultSx = { background: 'white' };

const URL_PREFIX = '/tags/';
const URL_VIECLAM_PREFIX = '/tag/';
const URL_MOGI_PREFIX = '/tag/';

const URL_PREFIX_MAP = {
  1: URL_PREFIX,
  2: URL_MOGI_PREFIX,
  3: URL_VIECLAM_PREFIX
};

const URL_PATTERN = /^[^\/].*/;

const schema = yup
  .object({
    url: yup
      .string()
      .required('Thiếu thông tin Url')
      .matches(URL_PATTERN, ' không hợp lệ')
  })
  .required();

const site_ids = [
  { value: 1, label: 'Muaban' },
  { value: 2, label: 'Mogi' },
  { value: 3, label: 'Vieclam' }
];

const defaultValues = {
  refer_id: '',
  url: '',
  name: '',
  anchor_text: '',
  publish: false,
  site_id: site_ids[0].value
};

const AddSeoTag = ({
  open,
  onClose,
  data,
  categoriesConfig,
  settingFilter,
  paramsCategoryFilter,
  cities,
  districts
}) => {
  const dispatch = useDispatch();

  const {
    getSeoTags: { seoTags },
    addSeoTag: { loading, message }
  } = useSelector(s => s.seo);

  const {
    reset,
    handleSubmit,
    watch,
    setValue,
    control,
    formState: { errors }
  } = useForm({
    defaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  useEffect(() => {
    if (data) {
      // Tìm seo_tags theo cate cấp 1.
      const getSeoTagsCategory = paramsCategoryFilter
        ? paramsCategoryFilter['0']
        : 0;

      dispatch(
        seoAction.getSeoTags.request({ category_id: getSeoTagsCategory })
      );
      reset({ ...defaultValues, ...data });
    }
  }, [data]);

  useEffect(() => {
    const { content, type } = message;
    if (content) {
      toast(content, { type });

      if (type === MSG_TYPES.SUCCESS) {
        onClose();
      }
    }
  }, [message]);

  const onSubmit = values => {
    const url = getUrlPrefix(watch('site_id')) + values.url;
    dispatch(seoAction.addSeoTag.request({ ...values, url }));
  };

  const getUrlPrefix = siteId => {
    return URL_PREFIX_MAP[siteId] || URL_PREFIX;
  };

  const getUrlHelperText = value => {
    if (value) {
      var url = getUrlPrefix(watch('site_id'));
      return url + value + (errors.url?.message || '');
    }

    return errors.url?.message;
  };

  const onChangeSite = siteId => {
    if (siteId > 0) {
      setValue('site_id', siteId);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogTitle>Thêm mới Tag</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <SelectFilter
              label="Website"
              value={watch('site_id')}
              onChange={v => onChangeSite(v)}
              dataSource={site_ids}
              sx={defaultSx}
              size={defaultSize}
            />

            <CategoryFilter
              data={categoriesConfig}
              setting={settingFilter}
              paramsFilter={paramsCategoryFilter}
              disabled
              sx={defaultSx}
            />

            <SelectFilter
              label="Tỉnh thành"
              value={watch('city_id')}
              dataSource={[{ name: '', id: 0 }, ...cities]}
              sx={defaultSx}
              size={defaultSize}
              attribute={{ label: 'name', value: 'id' }}
              disabled
            />

            <SelectFilter
              label="Quận/Huyện"
              value={watch('district_id')}
              dataSource={districts}
              sx={defaultSx}
              size={defaultSize}
              attribute={{ label: 'name', value: 'id' }}
              disabled
            />

            <ComboBox
              labelAttribute="keyword"
              valueAttribute="id"
              options={seoTags}
              label="Từ khóa"
              onChange={v => setValue('refer_id', v)}
              value={watch('refer_id')}
              size={defaultSize}
              sx={defaultSx}
              getOptionLabel={option =>
                option.keyword + '-' + (option.name || '')
              }
            />

            <FormControl sx={defaultSx}>
              <Controller
                name="url"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Url"
                    size={defaultSize}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          {getUrlPrefix(watch('site_id'))}
                        </InputAdornment>
                      )
                    }}
                    error={!!errors.url}
                    helperText={getUrlHelperText(field.value)}
                  />
                )}
              />
            </FormControl>

            <FormControl sx={defaultSx}>
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="Tên" size={defaultSize} />
                )}
              />
            </FormControl>

            <FormControl sx={defaultSx}>
              <Controller
                name="anchor_text"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Anchor Text"
                    size={defaultSize}
                  />
                )}
              />
            </FormControl>

            <Controller
              name="publish"
              control={control}
              render={({ field }) => (
                <FormGroup>
                  <FormControlLabel
                    control={<Checkbox {...field} checked={field.value} />}
                    label="Publish"
                  />
                </FormGroup>
              )}
            />
          </Stack>
        </DialogContent>

        <DialogActions>
          <CustomButton loading={loading} content="Lưu" type="submit" />
          <CustomButton content="Đóng" onClick={onClose} />
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default AddSeoTag;
