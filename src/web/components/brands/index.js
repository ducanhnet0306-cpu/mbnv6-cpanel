import {
  FormControlLabel,
  Stack,
  TextField,
  Checkbox,
  FormGroup
} from '@mui/material';
import { BreadCrumb, Page } from 'components/layout/common';
import { CustomButton } from 'components/common';
import Head from 'next/head';
import { resources } from 'resources';
import { useState, useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { brandAction } from 'redux/actions';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { parse } from 'query-string';
import { toast } from 'react-toastify';
import { formatDateTime, MSG_TYPES } from 'utils';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: 300, background: 'white' };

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
  updated_by: 0,
  pos: ''
};

const schema = yup.object().shape({
  pos: yup.object().nullable()
});

const Brand = ({ isAdd, type }) => {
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
    mode: 'onBlur',
    resolver: yupResolver(schema)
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

  useEffect(() => {
    if (brand) {
      reset({ ...formDefaultValues, ...brand });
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
        if (isAdd) {
          router.back();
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
    router.back();
  };

  return (
    <>
      <Head>
        <title>
          {`${resources.brand.addPageTitle} | ${pageTitle}`} | {modelTitle}
        </title>
      </Head>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[
              type == 'brand' ? { label: pageTitle } : { label: modelTitle }
            ]}
          />
        }
      >
        <Stack sx={{ maxWidth: 300 }}>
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

              <Controller
                name="pos"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Vị trí"
                    size={defaultSize}
                    sx={defaultSx}
                    error={!!errors.pos}
                    helperText={errors.pos?.message}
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

            <Stack
              spacing={defaultSpacing}
              direction="row"
              justifyContent="space-between"
              sx={{ marginTop: 2 }}
            >
              <CustomButton
                content={isAdd ? 'Thêm mới' : 'Chỉnh sửa'}
                type="submit"
                theme={isAdd ? 'buttonCreateSm' : 'buttonUpdateSm'}
              />

              <CustomButton
                content="Quay lại"
                theme="buttonBackSm"
                onClick={onBackToList}
              />
            </Stack>
          </form>
        </Stack>
      </Page>
    </>
  );
};

export default Brand;
