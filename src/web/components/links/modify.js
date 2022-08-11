import * as yup from 'yup';
import { useEffect } from 'react';
import {
  Container,
  Divider,
  MenuItem,
  Stack,
  TextField,
  useMediaQuery
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { MainContent, BreadCrumb, Page } from 'components/layout/common';
import { resources } from 'resources';
import { linkAction } from 'redux/actions';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';
import { onlyNumeric, DeviceWidth } from 'utils';
import { CustomButton } from 'components/common';

const hashCode = [
  {
    value: 'about_us',
    label: 'about_us'
  },
  {
    value: 'info',
    label: 'info'
  },
  {
    value: 'help',
    label: 'help'
  }
];

const schema = yup
  .object()
  .shape({
    link_type_id: yup.string().required(resources.link.linkTypeIdIsRequired),
    code: yup.string().required(resources.link.codeIsRequired),
    name: yup.string().required(resources.link.nameIsRequired),
    publish: yup.string().required(resources.link.publishRequired),
    no_follow: yup.string().required(resources.link.noFollowIsRequired),
    target_blank: yup.string().required(resources.link.targetBlankIsRequired),
    sort: yup
      .string()
      .required(resources.link.sortIsRequired)
      .matches(onlyNumeric, resources.link.sortIsInvalid)
      .min(0, resources.link.sortIsInvalid)
  })
  .required();

const ModifyLink = ({ type }) => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const {
    modifyLink,
    getLinkById: { result },
    getLinksByParentId: { link_type_id, status, offset },
    getLinkTypes,
    message
  } = useSelector(state => state.link);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onBlur',
    defaultValues: {
      link_type_id: '',
      code: '',
      name: '',
      url: '',
      ga_category: '',
      ga_action: '',
      publish: true,
      no_follow: true,
      target_blank: true,
      sort: ''
    }
  });

  const { id, parent_id } = parse(location.hash, { parseNumbers: true });

  const isMobile = useMediaQuery(`(max-width:${DeviceWidth.Mobile}px)`);

  // Effects.
  useEffect(() => {
    dispatch(linkAction.getLinkTypes.request());

    if (type === 'edit') getLinkById({ id });
  }, []);

  useEffect(() => {
    if (type === 'edit') reset({ ...result });
  }, [result]);

  useEffect(() => {
    if (message.type) toast(message.content);
  }, [message?.type]);

  // Functions.
  const getLinkById = ({ id }) => {
    dispatch(linkAction.getLinkById.request({ id }));
  };

  const onSubmit = (data, e) => {
    e.preventDefault();

    if (type === 'add') {
      dispatch(
        linkAction.addLink.request({
          ...data,
          parent_id: parent_id || 0
        })
      );
    } else {
      dispatch(
        linkAction.editLink.request({
          id: id,
          ...data
        })
      );
    }
  };

  // Render.
  return (
    <MainContent>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[
              type === 'add'
                ? { label: 'Thêm link' }
                : { label: 'Chỉnh sửa link' }
            ]}
          />
        }
      >
        <Container maxWidth="sm">
          <br />

          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={2} divider={<Divider flexItem />}>
              <>
                <Controller
                  name="link_type_id"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      id={field.name}
                      label="Loại link"
                      value={field?.value || ''}
                      error={!!errors.link_type_id}
                      helperText={errors.link_type_id?.message}
                      inputRef={field.ref}
                    >
                      {Array.isArray(getLinkTypes?.results) &&
                        getLinkTypes?.results.map(x => (
                          <MenuItem key={`ltid-${x.id}`} value={x.id}>
                            {x.name}
                          </MenuItem>
                        ))}
                    </TextField>
                  )}
                />

                <Controller
                  name="code"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      id={field.name}
                      label="Mã link"
                      value={field.value || ''}
                      inputProps={{ maxLength: 50 }}
                      error={!!errors.code}
                      helperText={errors.code?.message}
                      inputRef={field.ref}
                    >
                      {hashCode?.map(x => (
                        <MenuItem key={`hcid-${x.value}`} value={x.value}>
                          {x.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />

                <Controller
                  name="name"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      id={field.name}
                      label="Tên link"
                      value={field.value || ''}
                      inputProps={{ maxLength: 100 }}
                      error={!!errors.name}
                      helperText={errors.name?.message}
                      inputRef={field.ref}
                    />
                  )}
                />

                <Controller
                  name="url"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      id={field.name}
                      label="URL"
                      value={field.value || ''}
                      error={!!errors.url}
                      helperText={errors.url?.message}
                      inputRef={field.ref}
                    />
                  )}
                />

                <Controller
                  name="ga_category"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      id={field.name}
                      label="Ga Category"
                      value={field.value || ''}
                      inputProps={{ maxLength: 50 }}
                      error={!!errors.ga_category}
                      helperText={errors.ga_category?.message}
                      inputRef={field.ref}
                    />
                  )}
                />

                <Controller
                  name="ga_action"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      id={field.name}
                      label="Ga Action"
                      value={field.value || ''}
                      inputProps={{ maxLength: 50 }}
                      error={!!errors.ga_action}
                      helperText={errors.ga_action?.message}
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
                      id={field.name}
                      type="number"
                      label="Sắp xếp"
                      error={!!errors.sort}
                      helperText={errors.sort?.message}
                      inputRef={field.ref}
                    />
                  )}
                />

                <Controller
                  name="publish"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      id={field.name}
                      label="Trạng thái"
                      defaultValue={type === 'add' ? '' : field?.value}
                      error={!!errors.publish}
                      helperText={errors.publish?.message}
                      inputRef={field.ref}
                    >
                      <MenuItem value="true">True</MenuItem>
                      <MenuItem value="false">False</MenuItem>
                    </TextField>
                  )}
                />

                <Controller
                  name="no_follow"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      id={field.name}
                      label="Theo dõi"
                      defaultValue={type === 'add' ? '' : field?.value}
                      error={!!errors.no_follow}
                      helperText={errors.no_follow?.message}
                      inputRef={field.ref}
                    >
                      <MenuItem value="true">True</MenuItem>
                      <MenuItem value="false">False</MenuItem>
                    </TextField>
                  )}
                />

                <Controller
                  name="target_blank"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      id={field.name}
                      label="Mục tiêu rỗng"
                      defaultValue={type === 'add' ? '' : field?.value}
                      error={!!errors.target_blank}
                      helperText={errors.target_blank?.message}
                      inputRef={field.ref}
                    >
                      <MenuItem value="true">True</MenuItem>
                      <MenuItem value="false">False</MenuItem>
                    </TextField>
                  )}
                />
              </>

              <Stack direction="row" justifyContent="space-between" spacing={2}>
                <CustomButton
                  style={{ height: '3.5rem' }}
                  content="Quay lại"
                  theme={!isMobile ? 'buttonBackSm' : ''}
                  onClick={() => {
                    dispatch(linkAction.cleanMessages());
                    router.push({
                      pathname: '/links/by-parent',
                      hash: stringify({
                        id: parent_id || 0,
                        link_type_id,
                        status,
                        offset
                      })
                    });
                  }}
                />

                <CustomButton
                  type="submit"
                  content={type === 'add' ? <>Thêm mới</> : <>Chỉnh sửa</>}
                  disabled={!isDirty || isSubmitting}
                />
              </Stack>
            </Stack>
          </form>
        </Container>
      </Page>
    </MainContent>
  );
};

export default ModifyLink;
