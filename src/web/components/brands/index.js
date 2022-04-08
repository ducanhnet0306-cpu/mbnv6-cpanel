import {
  FormControlLabel,
  Stack,
  TextField,
  Checkbox,
  FormGroup,
  Button
} from '@mui/material';
import { MainContent } from 'components/layout/common';
import { Title } from 'components/common';
import Head from 'next/head';
import { resources } from 'resources';
import { useState, useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { brandAction } from 'redux/actions';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import { toast } from 'react-toastify';
import { formatDateTime, MSG_TYPES } from 'utils';

const defaultSize = 'small';
const defaultSpacing = 3;
const defaultSx = { width: 300 };

const formDefaultValues = {
  category_id: 0,
  parent_id: 0,
  code: '',
  code_url: '',
  name: '',
  icon_url: '',
  start_year: 0,
  end_year: 0,
  car_type: 0,
  car_seats: 0,
  enabled: false,
  sort: 0,
  created_by: 0,
  updated_by: 0
};

const Brand = ({ isAdd, isType }) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [getBrandError, setGetBrandError] = useState(false);
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors }
  } = useForm({
    defaultValues: formDefaultValues,
    mode: 'onBlur'
  });

  const {
    loading,
    message: modifyBrandMessage,
    id
  } = useSelector(state => state.brand.modifyBrand);

  const { brand, message: getBrandMessage } = useSelector(
    state => state.brand.getBrandById
  );

  const [pageTitle, setPageTitle] = useState(
    isAdd ? resources.brand.addPageTitle : resources.brand.updatePageTitle
  );

  const [modelTitle, setModelTitle] = useState(
    isAdd ? resources.model.addModelTitle : resources.model.updateModelTitle
  );

  // Clear all when unmount.
  useEffect(() => {
    return () => dispatch(brandAction.clearAllModifyBrand());
  }, []);

  const [result, setResult] = useState([]);
  useEffect(() => {
    if (brand) {
      reset({ ...brand });
      setResult(brand);
    }
  }, [brand]);

  useEffect(() => {
    if (location.hash) {
      const { id, category_id, parent_id } = parse(location.hash, {
        parseNumbers: true
      });
      setValue('category_id', category_id);
      setValue('parent_id', parent_id);
      if (id) {
        dispatch(brandAction.getBrandById.request({ id }));
      }
    }
  }, []);

  useEffect(() => {
    if (getBrandMessage.content) {
      const { type, content } = getBrandMessage;
      if (type === MSG_TYPES.ERROR) {
        setGetBrandError(true);
        toast(content, { type });
      } else {
        setGetBrandError(false);
      }
    }
  }, [getBrandMessage]);

  useEffect(() => {
    if (modifyBrandMessage.content) {
      const { type, content } = modifyBrandMessage;
      toast(content, { type });

      if (modifyBrandMessage.type === MSG_TYPES.SUCCESS) {
        if (isAdd && isType == 'brand') {
          dispatch(brandAction.clearAllModifyBrand());
          // Không set option shallow = true vì khi back lại form add sẽ k clear state.
          router.push({
            pathname: '/brands/edit',
            hash: stringify({ id: id, type: 'brand' })
          });
        } else if (isAdd && isType == 'model') {
          dispatch(brandAction.clearAllModifyBrand());
          // Không set option shallow = true vì khi back lại form add sẽ k clear state.
          router.push({
            pathname: '/brands/edit',
            hash: stringify({ id: id, type: 'model' })
          });
        } else if (brand) {
          dispatch(brandAction.getBrandById.request({ id: brand.id }));
        }
      }
    }
  }, [modifyBrandMessage]);

  const onSubmit = data => {
    if (isAdd) {
      dispatch(brandAction.addBrand.request(data));
    } else {
      dispatch(brandAction.updateBrand.request(data));
    }
  };

  const onBackToList = () => {
    router.push({ pathname: '/brands' });
  };

  return (
    <>
      <Head>
        <title>
          {`${resources.brand.addPageTitle} | ${pageTitle}`} | {modelTitle}
        </title>
      </Head>
      <MainContent>
        {isType == 'brand' && <Title name={pageTitle} />}

        {isType == 'model' && <Title name={modelTitle} />}

        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={defaultSpacing}>
            <Controller
              name="code"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Mã"
                  value={field.value || ''}
                  size={defaultSize}
                  error={!!errors.code}
                  helperText={errors.code?.message}
                  inputRef={field.ref}
                />
              )}
            />

            <Controller
              name="code_url"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  value={field.value || ''}
                  label="Url"
                  size={defaultSize}
                  error={!!errors.code_url}
                  helperText={errors.code_url?.message}
                  inputRef={field.ref}
                />
              )}
            />

            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  value={field.value || ''}
                  label="Tên"
                  size={defaultSize}
                  error={!!errors.name}
                  helperText={errors.name?.message}
                  inputRef={field.ref}
                />
              )}
            />

            <Controller
              name="sort"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Sắp xếp"
                  size={defaultSize}
                  error={!!errors.sort}
                  helperText={errors.sort?.message}
                  inputRef={field.ref}
                />
              )}
            />

            <Controller
              name="enabled"
              control={control}
              render={({ field }) => (
                <FormGroup>
                  <FormControlLabel
                    control={<Checkbox {...field} checked={field.value} />}
                    label="Hiệu lực"
                  />
                </FormGroup>
              )}
            />

            <Controller
              name="icon_url"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  id={field.name}
                  label="Icon URL"
                  value={field.value || ''}
                  size={defaultSize}
                  sx={defaultSx}
                  inputProps={{ maxLength: 255 }}
                  error={!!errors.icon_url}
                  helperText={errors.icon_url ? errors.icon_url?.message : ''}
                  inputRef={field.ref}
                />
              )}
            />

            {isAdd == false && (
              <>
                <Controller
                  name="created"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      value={formatDateTime(field.value)}
                      sx={defaultSx}
                      label="Ngày tạo"
                      size={defaultSize}
                      disabled
                    />
                  )}
                />

                <Controller
                  name="updated"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      value={formatDateTime(field.value)}
                      sx={defaultSx}
                      label="Ngày cập nhật"
                      size={defaultSize}
                      disabled
                    />
                  )}
                />
              </>
            )}
          </Stack>

          <Stack spacing={defaultSpacing} direction="row" sx={{ marginTop: 3 }}>
            <Button type="submit" variant="outlined">
              {isAdd ? 'Thêm mới' : 'Chỉnh sửa'}
            </Button>

            <Button variant="outlined" onClick={onBackToList}>
              Quay lại danh sách
            </Button>
          </Stack>
        </form>
      </MainContent>
    </>
  );
};

export default Brand;
