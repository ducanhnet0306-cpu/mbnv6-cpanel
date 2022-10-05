import { FormControl, Stack, TextField } from '@mui/material';
import { BackdropLoading } from 'components/common';
import CustomButton from 'components/common/custom-button';
import { BreadCrumb, Page } from 'components/layout/common';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { filterRangeAction } from 'redux/actions';
import { resources as res } from 'resources';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { parse } from 'query-string';
import { useRouter } from 'next/router';
import Head from 'next/head';

const defaultSize = 'small';
const defaultSx = { background: 'white' };
const formDefaultValues = {
  name: '',
  value: 0,
  from_value: 0,
  to_value: 0,
  sort: 1
};
const schema = yup.object().shape({
  name: yup.string().required(res.filterRange.nameIsRequired),
  sort: yup.number().required(res.filterRange.sortIsRequired),
  value: yup.number().transform((currentValue, originalValue) => {
    return originalValue === '' ? 0 : currentValue;
  }),
  from_value: yup.number().transform((currentValue, originalValue) => {
    return originalValue === '' ? 0 : currentValue;
  }),
  to_value: yup
    .number()
    .min(yup.ref('from_value'), res.filterRange.toValueInValid)
    .transform((currentValue, originalValue) => {
      return originalValue === '' ? 0 : currentValue;
    })
});
const FilterRangesSub = ({ isEdit }) => {
  // Init.
  const dispatch = useDispatch();
  const router = useRouter();
  // for edit
  const [filterRangeId, setFilterRangeId] = useState(0);
  // for create
  const [filterId, setFilterId] = useState(0);
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues: formDefaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  // Get state.
  const { filterRange, message, updateState } = useSelector(
    state => state.filterRange
  );
  const { loading: getting, result } = filterRange;
  const { loading: updating, message: resultOfUpdate, refesh } = updateState;

  // Handle page.
  useEffect(() => {
    if (location.hash) {
      let { id } = parse(location.hash, { parseNumbers: false });
      id = parseInt(id);
      if (isEdit) {
        setFilterRangeId(id);
        dispatch(filterRangeAction.getFilterRangeById.request({ id }));
      } else {
        setFilterId(id);
      }
    }
  }, []);

  useEffect(() => {
    if (result) {
      if (result.id == filterRangeId) {
        reset(result);
      }
    }
  }, [result]);

  useEffect(() => {
    if (message?.type !== undefined) {
      let { type, content } = message;
      toast(content, { type });
      dispatch(filterRangeAction.clearAllMessage());
    }
  }, [message]);

  useEffect(() => {
    if (resultOfUpdate?.type !== undefined) {
      let { type, content } = resultOfUpdate;
      toast(content, { type });
      dispatch(filterRangeAction.clearAllMessage());
    }
  }, [resultOfUpdate]);

  // submit data
  const onSubmit = (data, e) => {
    e.preventDefault();
    if (isEdit) {
      dispatch(
        filterRangeAction.updateFilterRange.request({
          id: filterRangeId,
          ...data
        })
      );
    } else {
      dispatch(
        filterRangeAction.createFilterRange.request({
          filter_id: filterId,
          ...data
        })
      );
    }
  };

  // refesh after submitted
  useEffect(() => {
    if (refesh && isEdit) {
      dispatch(
        filterRangeAction.getFilterRangeById.request({ id: filterRangeId })
      );
    } else {
      reset(formDefaultValues);
    }
  }, [refesh]);

  return (
    <>
      <Head>
        <title>Khoảng giá trị | {isEdit ? 'Chỉnh sửa' : 'Thêm mới'}</title>
      </Head>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[
              { label: 'Khoảng giá trị' },
              { label: isEdit ? 'Chỉnh sửa' : 'Thêm mới' }
            ]}
          />
        }
      >
        <BackdropLoading loading={getting} />
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack direction="column" spacing={2} maxWidth={400}>
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Tên khoảng giá trị"
                  error={!!errors.name}
                  helperText={errors.name?.message}
                  size={defaultSize}
                  sx={defaultSx}
                />
              )}
            />
            <Controller
              name="value"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  label="Giá trị"
                  InputProps={{ inputProps: { min: 0 } }}
                  error={!!errors.value}
                  helperText={errors.value?.message}
                  size={defaultSize}
                  sx={defaultSx}
                />
              )}
            />
            <FormControl>Khoảng giá trị</FormControl>
            <Stack direction="row" spacing={1}>
              <Controller
                name="from_value"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="number"
                    label="Giá trị đầu"
                    style={{ flex: 1 }}
                    InputProps={{ inputProps: { min: 0 } }}
                    error={!!errors.from_value}
                    helperText={errors.from_value?.message}
                    size={defaultSize}
                    sx={defaultSx}
                  />
                )}
              />
              <Controller
                name="to_value"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    style={{ flex: 1 }}
                    InputProps={{ inputProps: { min: 0 } }}
                    type="number"
                    label="Giá trị cuối"
                    error={!!errors.to_value}
                    helperText={errors.to_value?.message}
                    size={defaultSize}
                    sx={defaultSx}
                  />
                )}
              />
            </Stack>
            <Controller
              name="sort"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  InputProps={{ inputProps: { min: 1 } }}
                  label="Thứ tự"
                  error={!!errors.sort}
                  helperText={errors.sort?.message}
                  size={defaultSize}
                  sx={defaultSx}
                />
              )}
            />
            <BackdropLoading loading={updating} />
            <Stack direction="row" justifyContent="space-between">
              <CustomButton
                theme="buttonBackSm"
                content="Quay lại"
                onClick={() => router.back()}
              />
              <CustomButton
                type="submit"
                theme={isEdit ? 'buttonUpdateSm' : 'buttonCreateSm'}
                content={isEdit ? 'Cập nhật' : 'Thêm mới'}
                disabled={(!isDirty && isEdit) || getting || updating}
              />
            </Stack>
          </Stack>
        </form>
      </Page>
    </>
  );
};

export { FilterRangesSub };
