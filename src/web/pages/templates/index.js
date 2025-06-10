import { Stack, TextField } from '@mui/material';
import {
  BackdropLoading,
  Confirmation,
  CustomButton,
  SelectFilter,
  SimpleTable
} from 'components/common';
import {
  Box,
  BreadCrumb,
  ButtonFilterWrapper,
  EachRowFilterWrapper,
  Page
} from 'components/layout/common';
import { useIsMobile } from 'hooks';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { templateAction } from 'redux/actions';
import { MSG_TYPES, websites } from 'utils';

const defaultLimit = 50;
const defaultSx = { width: 250 };
const defaultSize = 'small';

const updatedWebsites = [...websites, { label: 'Vieclam.net', value: 3 }];

const BC_data = [{ label: 'Danh sách template' }];

const Sorts = [
  { label: 'Ngày tạo mới', value: 'created' },
  { label: 'Ngày sửa cuối', value: 'updated' },
  { label: 'Mã', value: 'code' },
  { label: 'Tên', value: 'name' }
];

const defaultValues = {
  site_id: updatedWebsites[0].value,
  keyword: '',
  sort: Sorts[0].value
};

export default function Templates() {
  const router = useRouter();
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

  const { getTemplates, deleteTemplate, getTotalTemplates } = useSelector(
    s => s.template
  );

  const [openConfirm, setOpenConfirm] = useState(false);
  const [idToDelete, setIdToDelete] = useState(null);

  const { control, reset, handleSubmit, watch, setValue, getValues } = useForm({
    defaultValues
  });

  useEffect(() => {
    return () => dispatch(templateAction.clearGetList());
  }, []);

  useEffect(() => {
    if (location.hash) {
      const params = parse(location.hash);

      reset(params);
      onGetTemplates(params, +params.offset, defaultLimit);
    }
  }, []);

  useEffect(() => {
    const { type, content } = getTemplates.message;

    if (content) {
      toast(content, { type });
    }
  }, [getTemplates.message]);

  useEffect(() => {
    const { type, content } = deleteTemplate.message;

    if (content) {
      toast(content, { type });
    }

    if (type === MSG_TYPES.SUCCESS) {
      onSubmit(getValues());
    }
  }, [deleteTemplate.message]);

  const onGetTemplates = (
    values,
    offset = 0,
    limit = defaultLimit,
    isPageChange
  ) => {
    const requestBody = {
      ...values,
      keyword: values.keyword.trim(),
      offset: +offset,
      limit
    };
    router.push('#' + stringify(requestBody), undefined, { shallow: true });
    dispatch(templateAction.getTemplates.request(requestBody));
    if (!isPageChange) {
      dispatch(templateAction.getTotalTemplates.request(requestBody));
    }
  };

  const onPageChange = page => {
    let offset = (page - 1) * defaultLimit;
    setValue('offset', offset);
    onGetTemplates(getValues(), offset, defaultLimit, true);
  };

  const onSubmit = values => {
    setValue('offset', 0);
    onGetTemplates(values, 0, defaultLimit, false);
  };

  const onDelete = id => {
    setIdToDelete(id);
    setOpenConfirm(true);
  };

  const onConfirmDelete = () => {
    dispatch(templateAction.deleteTemplate.request({ id: idToDelete }));
    setIdToDelete(null);
    setOpenConfirm(false);
  };

  const onCancelDelete = () => {
    setIdToDelete(null);
    setOpenConfirm(false);
  };

  const columns = [
    { id: 'index', label: 'STT', minWidth: 10 },
    { id: 'code', label: 'Mã', minWidth: 60 },
    { id: 'name', label: 'Tên', minWidth: 150 },
    { id: 'subject', label: 'Tiêu đề', minWidth: 200 },
    {
      id: 'fn',
      label: 'Thao tác',
      minWidth: 180,
      align: 'right',
      render: (row, index) => (
        <Stack direction="row" spacing={2} justifyContent="flex-end">
          <CustomButton
            content="Chi tiết"
            onClick={() => router.push(router.pathname + '/edit#id=' + row.id)}
          />

          <CustomButton content="Xóa" onClick={() => onDelete(row.id)} />
        </Stack>
      )
    }
  ];

  const getLoading = () => {
    return getTemplates.loading || deleteTemplate.loading;
  };

  return (
    <>
      <Head>
        <title>Danh sách template</title>
      </Head>

      <BackdropLoading loading={getLoading()} />

      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <Box fullWidth>
          <form onSubmit={handleSubmit(onSubmit)}>
            <EachRowFilterWrapper isMobile={isMobile}>
              <SelectFilter
                sx={defaultSx}
                size={defaultSize}
                dataSource={updatedWebsites}
                label="Trang"
                onChange={v => setValue('site_id', v)}
                value={watch('site_id')}
              />

              <Controller
                name="keyword"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    sx={defaultSx}
                    label="Từ khóa"
                    size={defaultSize}
                  />
                )}
              />

              <SelectFilter
                sx={defaultSx}
                size={defaultSize}
                dataSource={Sorts}
                label="Sắp xếp"
                onChange={v => setValue('sort', v)}
                value={watch('sort')}
              />

              <ButtonFilterWrapper>
                <CustomButton
                  type="submit"
                  content="Tìm kiếm"
                  theme="buttonSearchSm"
                  showOnlyStartIcon={isMobile}
                />
              </ButtonFilterWrapper>

              <CustomButton
                theme="buttonCreateSm"
                content="Thêm mới"
                sx={{ mb: '10px' }}
                onClick={() => router.push(router.pathname + '/add')}
              />
            </EachRowFilterWrapper>
          </form>
        </Box>

        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, overflow: 'visible' }}
        >
          <SimpleTable
            columns={columns}
            rows={getTemplates.templates}
            limit={defaultLimit}
            page={1 + Math.floor(watch('offset') / defaultLimit)}
            count={Math.ceil(getTotalTemplates.total / defaultLimit)}
            onPageChange={onPageChange}
          />
        </Box>

        <Confirmation
          title="Xác nhận xóa"
          content={'Bạn có chắc muốn xóa template này?'}
          onConfirm={onConfirmDelete}
          onCancel={onCancelDelete}
          open={openConfirm}
        />
      </Page>
    </>
  );
}
