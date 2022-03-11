import * as yup from 'yup';

import {
  Button,
  Stack,
  TextField,
  FormControlLabel,
  Checkbox,
  Typography
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { SnackbarWrapper } from 'components/common';
import { useDispatch, useSelector } from 'react-redux';

import { MainContent } from 'components/layout/common';
import { Title } from 'components/common/title';
import { seoAction, cityAction, wardAction } from 'redux/actions';
import { Fragment, memo, useEffect, useState } from 'react';
import styles from 'pages/functions/function.module.scss';
import EditorWrapper from 'components/common/editor';
import { toast } from 'react-toastify';
import { parse } from 'query-string';
import cities from 'pages/cities';

const addSeo = () => {
  const { items, open, message, status } = useSelector(state => state.seo);
  const dispatch = useDispatch();
  const onSubmit = (data, e) => {
    e.preventDefault();

    dispatch(seoAction.addSeo.request({ ...data }));

    reset(
      { ...null },
      {
        keepDirty: false,
        keepDefaultValues: true,
        keepValues: false
      }
    );
  };

  const [input, setInput] = useState({});

  const [currentCity, setCurrentCity] = useState(null);
  const [currentDistrict, setCurrentDistrict] = useState(null);

  useEffect(() => {
    if (location.hash) {
      const params = parse(location.hash, { parseNumbers: true });
      setInput(params);
      getCityById({ id: params.cities });
      getCityById({ id: params.districts });
      getWardById({ id: params.FilterId });
    }
  }, []);

  const { city } = useSelector(state => state.city);
  const getCityById = ({ id }) => {
    dispatch(cityAction.getCityById.request({ id }));
  };

  const { ward } = useSelector(state => state.ward);
  const getWardById = ({ id }) => {
    dispatch(wardAction.getWardById.request({ id }));
  };

  useEffect(() => {
    if (city.value.id == input?.cities) {
      setCurrentCity(city);
    }
    if (city.value.id == input?.districts) {
      setCurrentDistrict(city);
    }
  }, [city]);

  const handleClean = () => {
    dispatch(seoAction.cleanMessage());
  };

  useEffect(() => {
    if (message) {
      toast(message.content, {
        type: message.type,
        onClose: () => dispatch(seoAction.cleanMessage())
      });
    }
  }, [message]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    mode: 'onBlur',
    defaultValues: {
      id: 0,
      page_id: 0,
      category_id: 0,
      city_id: 0,
      district_id: 0,
      refer_type_id: 0,
      refer_id: 0,
      seo_template_id: 0,
      seo_type_id: 0,
      ward: 0,
      user_create: 0,
      property: 0,
      url: '',
      hash_url: '',
      name: '',
      anchor_text: '',
      suggests: [''],
      breadcrumb: '',
      title: '',
      head_title: '',
      keyword: '',
      description: '',
      footer: '',
      og_image: '',
      canonical: '',
      seo_template_data: '',
      filter: '',
      weight: 0,
      publish: true,
      is_inherited: true,
      is_auto: true,
      is_approved: true,
      approved_by: 0,
      approved_at: '2022-03-04T02:44:39.520Z',
      created_by: 0,
      updated_by: 0,
      generated_at: '2022-03-04T02:44:39.520Z',
      created: '2022-03-04T02:44:39.520Z',
      updated: '2022-03-04T02:44:39.520Z',
      see_more: false,
      sector: ''
    }
  });

  return (
    <MainContent>
      <div style={{ paddingTop: 15 }}>
        <Title
          name="Cập nhật SEO"
          url={{
            pathname: '/seo'
            // hash: stringify({ offset, limit, keyword, is_active })
          }}
        />
        <form className={styles.formStyle} onSubmit={handleSubmit(onSubmit)}>
          {/* <Loading loading={loading} /> */}
          <Stack direction="column" spacing={5}>
            <Fragment>
              <Typography variant="subtitle2">Trang:</Typography>
            </Fragment>

            <Fragment>
              {input?.cities > 0 && (
                <Typography variant="subtitle2">
                  Khu vực: {currentDistrict.value.name}
                  {input?.cities > 0 && (
                    <span> - {currentCity.value.name}</span>
                  )}
                </Typography>
              )}
            </Fragment>

            {input?.refer_type_id == 8 && (
              <Fragment>
                <Typography variant="subtitle2">
                  Phường: {ward.value.name}
                  <span> - {currentDistrict.value.name}</span>
                  <span> - {currentCity.value.name}</span>
                </Typography>
              </Fragment>
            )}

            {/* <Fragment>
              <Typography variant="subtitle2">
                Phường: {ward.value.name}
              </Typography>
            </Fragment> */}

            <Fragment>
              <Typography variant="subtitle2">Nhãn hiệu:</Typography>
            </Fragment>

            <Controller
              name="property"
              control={control}
              render={({ field: { onBlur, value, name, ref } }) => (
                <TextField
                  id="property"
                  label="Loại/Kiểu BĐS"
                  defaultValue="0"
                  InputProps={{
                    readOnly: true
                  }}
                />
              )}
            />
            <Controller
              name="title"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <TextField
                  id={name}
                  label="Title"
                  type="text"
                  value={value}
                  inputProps={{ maxLength: 150 }}
                  onChange={onChange}
                  onBlur={onBlur}
                  inputRef={ref}
                />
              )}
            />

            <Controller
              name="url"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <TextField
                  id={name}
                  label="url"
                  type="text"
                  value={value}
                  inputProps={{ maxLength: 150 }}
                  onChange={onChange}
                  onBlur={onBlur}
                  inputRef={ref}
                />
              )}
            />

            <Controller
              name="head_title"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <TextField
                  id={name}
                  label="Head Title"
                  value={value}
                  type="text"
                  onChange={onChange}
                  onBlur={onBlur}
                  inputRef={ref}
                />
              )}
            />
            <Controller
              name="keyword"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <TextField
                  id={name}
                  label="Keyword"
                  value={value}
                  onChange={onChange}
                  onBlur={onBlur}
                  inputRef={ref}
                />
              )}
            />
            <Controller
              name="description"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <TextField
                  id={name}
                  label="Description"
                  value={value}
                  onChange={onChange}
                  onBlur={onBlur}
                  inputRef={ref}
                />
              )}
            />

            <Controller
              name="footer"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <EditorWrapper />
              )}
            />

            <Controller
              name="is_inherited"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <FormControlLabel
                  id={name}
                  value={value}
                  control={<Checkbox />}
                  label="Hiệu lực"
                />
              )}
            />
            <Controller
              name="see_more"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <FormControlLabel
                  id={name}
                  value={value}
                  control={<Checkbox />}
                  label="Xem thêm"
                />
              )}
            />
            <Controller
              name="is_approved"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <FormControlLabel
                  id={name}
                  control={<Checkbox defaultChecked />}
                  label="duyệt"
                  disabled
                />
              )}
            />
            <Controller
              name="created"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <TextField id={name} value={value} label="Ngày tạo" disabled />
              )}
            />
            <Controller
              name="created_by"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <TextField id={name} value={value} label="Người tạo" disabled />
              )}
            />

            <Controller
              name="updated_by"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <TextField
                  id={name}
                  value={value}
                  label="Người cập nhật"
                  disabled
                />
              )}
            />

            <Controller
              name="updated"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <TextField value={value} label="Ngày cập nhật" disabled />
              )}
            />

            <Stack direction="row" spacing={3} sx={{ alignSelf: 'flex-end' }}>
              <Button
                type="submit"
                variant="contained"
                sx={{ maxWidth: 200, alignSelf: 'flex-end' }}
                color="warning"
                // disabled={!isDirty || isSubmitting}
              >
                Thêm mới
              </Button>
            </Stack>
          </Stack>
        </form>

        {message && (
          <SnackbarWrapper
            key={message.type}
            open={open}
            handleClose={() => handleClean()}
            color={message.type}
            content={message.content}
          />
        )}
      </div>
    </MainContent>
  );
};
export default memo(addSeo);
