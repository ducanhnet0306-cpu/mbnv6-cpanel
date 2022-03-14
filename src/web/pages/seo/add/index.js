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
import { parse } from 'query-string';
import { toast } from 'react-toastify';

const addSeo = () => {
  const dispatch = useDispatch();
  const onSubmit = (data, e) => {
    e.preventDefault();

    if (seos.id == undefined) {
      dispatch(seoAction.addSeo.request({ ...data }));
    }

    if (seos.id > 0) {
      dispatch(seoAction.editSeo.request({ ...data }));
    }

    // reset(
    //   { ...null },
    //   {
    //     keepDirty: false,
    //     keepDefaultValues: true,
    //     keepValues: false
    //   }
    // );
  };

  const [input, setInput] = useState({});

  const [currentCity, setCurrentCity] = useState(null);
  const [currentDistrict, setCurrentDistrict] = useState(null);

  const ReferTypes = { ward: 8, street: 3, project: 5, wardOrStreet: 0 };

  const { seos, open, message, status } = useSelector(state => state.seo);
  const { result } = useSelector(state => state.city);
  const { wardById } = useSelector(state => state.ward);

  const getCity = ({ id }) => {
    dispatch(cityAction.getCity.request({ id: id }));
  };
  const getWard = ({ id }) => {
    dispatch(wardAction.getWard.request({ id: id }));
  };

  useEffect(() => {
    if (result.id == input?.cities) {
      setCurrentCity(result);
    }
    if (result.id == input?.districts) {
      setCurrentDistrict(result);
    }
  }, [result]);

  useEffect(() => {
    if (location.hash) {
      const params = parse(location.hash, { parseNumbers: true });
      setInput(params);
      getCity({ id: params.cities });
      setCurrentCity(result);
      getCity({ id: params.districts });
      setCurrentDistrict(result);
      getWard({ id: params.FilterId });
    }
  }, []);

  // Show thông báo.
  useEffect(() => {
    if (message) {
      toast(message.content, {
        type: message.type,
        onClose: () => dispatch(seoAction.cleanMessage())
      });
    }
  }, [message]);

  const handleClean = () => {
    dispatch(seoAction.cleanMessage());
  };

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
      approved_at: new Date(),
      created_by: 0,
      updated_by: 0,
      generated_at: new Date(),
      created: new Date(),
      updated: new Date(),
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
            <>
              <Typography variant="subtitle2">Trang:</Typography>
            </>

            <>
              {input?.cities > 0 && (
                <Typography variant="subtitle2">
                  Khu vực: {currentDistrict.name}
                  {input?.cities > 0 && <span> - {currentCity.name}</span>}
                </Typography>
              )}
            </>

            {input?.refer_type_id == ReferTypes.ward && (
              <>
                <Typography variant="subtitle2">
                  Phường: {wardById.name}
                  <span> - {currentDistrict.name}</span>
                  <span> - {currentCity.name}</span>
                </Typography>
              </>
            )}

            {/* <>
              <Typography variant="subtitle2">
                Phường: {ward.value.name}
              </Typography>
            </> */}

            <>
              <Typography variant="subtitle2">Nhãn hiệu:</Typography>
            </>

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
                <EditorWrapper
                  id={name}
                  onChange={onChange}
                  value={value}
                  onBlur={onBlur}
                  inputRef={ref}
                  footer={seos?.footer ?? ''}
                />
              )}
            />

            <Controller
              name="is_inherited"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <FormControlLabel
                  id={name}
                  value={value}
                  checked={value}
                  onChange={onChange}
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
                  checked={value}
                  onChange={onChange}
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
              >
                Cập nhật
              </Button>
            </Stack>
          </Stack>
        </form>
      </div>
    </MainContent>
  );
};
export default memo(addSeo);
