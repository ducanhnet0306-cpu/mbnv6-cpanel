import { Stack, TextField, useMediaQuery } from '@mui/material';
import { BreadCrumb, Page, Box } from 'components/layout/common';
import Head from 'next/head';
import { Controller, useForm } from 'react-hook-form';
import { resources } from 'resources';
import { DeviceWidth, formatDateTime, MSG_TYPES } from 'utils';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { postingFlowAction } from 'redux/actions';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { parse } from 'query-string';
import { BackdropLoading, CustomButton } from 'components/common';

const defaultSize = 'small';
const defaultSpacing = 3;
const defaultSx = { width: '100%' };
const defaultSxMobile = { width: 250 };

const formDefaultValues = {
  id: '',
  name: ''
};
const schema = yup
  .object({ name: yup.string().required(resources.postingFlow.nameIsRequired) })
  .required();
const PostingFlow = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const { loading, message: modifyPostingFlowMessage } = useSelector(
    state => state.postingFlow.modifyPostingFlow
  );
  const { postingFlow, message: getPostingFlowMessage } = useSelector(
    state => state.postingFlow.getPostingFlow
  );
  const [pageTitle, setPageTitle] = useState(
    resources.postingFlow.addPageTitle
  );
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
  const isMobile = useMediaQuery(`(max-width:${DeviceWidth.Mobile}px)`);

  // Lấy id từ route.
  useEffect(() => {
    if (location.hash) {
      const { id } = parse(location.hash, { parseNumbers: true });
      if (id) {
        setPageTitle(resources.postingFlow.updatePageTitle);
        dispatch(postingFlowAction.getPostingFlow.request({ id }));
      }
    }
  }, []);
  // Reset form nếu lấy được data.
  useEffect(() => {
    if (postingFlow) {
      reset({ ...postingFlow });
      return () => dispatch(postingFlowAction.clearPostingFlow());
    }
  }, [postingFlow]);
  // Thông báo lấy data.
  useEffect(() => {
    if (getPostingFlowMessage.content) {
      const { type, content } = getPostingFlowMessage;
      const onClose = () =>
        dispatch(postingFlowAction.clearGetPostingFlowMessage());
      toast(content, { type, onClose });
    }
  }, [getPostingFlowMessage]);
  // Thông báo Add/Update.
  useEffect(() => {
    if (modifyPostingFlowMessage.content) {
      const { type, content } = modifyPostingFlowMessage;
      const onClose = () =>
        dispatch(postingFlowAction.clearModifyPostingFLowMessage());
      toast(content, { type, onClose });
      // Nếu thêm/cập nhật thành công thì reset.
      if (modifyPostingFlowMessage.type === MSG_TYPES.SUCCESS) {
        if (postingFlow) {
          dispatch(
            postingFlowAction.getPostingFlow.request({ id: postingFlow.id })
          );
        } else {
          reset({ ...formDefaultValues });
        }
      }
    }
  }, [modifyPostingFlowMessage]);
  const onSubmit = data => {
    // Nếu có data là form Update.
    if (postingFlow) {
      dispatch(postingFlowAction.updatePostingFlow.request(data));
    } else {
      dispatch(postingFlowAction.addPostingFlow.request(data));
    }
  };
  const disabledSubmit = () => !isDirty;
  return (
    <>
      <Head>
        <title>{`${resources.postingFlow.pageTitle} | ${pageTitle}`}</title>
      </Head>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[
              { label: 'Danh sách flow đăng tin' },
              postingFlow ? { label: 'Chỉnh sửa' } : { label: 'Thêm mới' }
            ]}
          />
        }
      >
        <BackdropLoading loading={loading} />

        <Box>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={defaultSpacing}>
              <Controller
                name="id"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Mã"
                    size={defaultSize}
                    disabled
                  />
                )}
              />

              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Tên Flow"
                    size={defaultSize}
                    error={!!errors.name}
                    helperText={errors.name?.message}
                  />
                )}
              />

              {postingFlow && (
                <>
                  <Controller
                    name="created"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        value={formatDateTime(field.value)}
                        label="Ngày tạo"
                        size={defaultSize}
                        disabled
                      />
                    )}
                  />

                  <Controller
                    name="created_by"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="Người tạo"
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
                        label="Ngày cập nhật"
                        size={defaultSize}
                        disabled
                      />
                    )}
                  />

                  <Controller
                    name="updated_by"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="Người cập nhật"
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
              sx={{ marginTop: 3 }}
              justifyContent="space-between"
            >
              <CustomButton
                theme="buttonBackSm"
                content="Quay lại"
                onClick={() => router.back()}
              />

              <CustomButton
                content="Lưu"
                type="submit"
                loading={loading}
                disabled={disabledSubmit()}
              />
            </Stack>
          </form>
        </Box>
      </Page>
    </>
  );
};
export default PostingFlow;
