import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack
} from '@mui/material';
import { BackdropLoading, CustomButton, SimpleTable } from 'components/common';
import { BreadCrumb, Page, Box } from 'components/layout/common';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import React, { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { ReviewErrorServices } from 'services/review-error-services';
import { MSG_TYPES } from 'utils';

const defaultSize = 'small';
const defaultWidth = { width: 200 };
const defaultLimit = 20;
const defaultSx = { width: '100%', background: 'white' };
const publishStatus = [
  {
    value: 1,
    label: 'Đang hiện'
  },
  {
    value: 2,
    label: 'Đã ẩn'
  }
];
const defaultValues = {
  publish: 0
};

const ReviewErrors = () => {
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
  const [itemUpdatePublish, setItemUpdatePublish] = useState();

  const {
    control,
    reset,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors }
  } = useForm({
    defaultValues: defaultValues,
    mode: 'onBlur'
  });

  useEffect(() => {
    const params = parse(location.hash, { parseNumbers: false });
    fetchReviewErrors(params, params.offset, params.limit);
  }, [loading]);

  const onGetReviewErrors = values => {
    fetchReviewErrors(values, 0, defaultLimit);
  };

  const handleClickOpen = item => {
    setOpenConfirmDialog(true);
    setItemUpdatePublish(item);
  };

  const handleClose = () => {
    setOpenConfirmDialog(false);
  };

  const onSubmit = e => {
    e.preventDefault();
    handleSubmit(onGetReviewErrors)();
  };

  const fetchReviewErrors = async (params, offset, limit) => {
    params.offset = offset > 0 ? offset : 0;
    setValue('offset', params.offset);
    params.limit = limit;
    router.push(
      {
        pathname: '/review-errors',
        hash: stringify({ ...params })
      },
      undefined,
      { shallow: true }
    );

    // Get review errors
    const { response, success } = await ReviewErrorServices.getReviewErrors({
      ...params
    });

    if (success) {
      setItems(response.items);
      setTotal(response.total);
    } else {
      let message = response.message;
      setItems([]);
      setTotal(0);
      if (!message) {
        message = 'Không lấy được danh sách lỗi duyệt tin';
      }
      toast.error(message);
    }
  };

  function onPageChange(type) {
    const values = getValues();
    return v => fetchReviewErrors(values, (v - 1) * defaultLimit, defaultLimit);
  }

  const onUpdatePublish = async item => {
    const { id, publish } = item;
    setLoading(true);
    let publishUpdate = !publish;
    const { response, success } =
      await ReviewErrorServices.updatePublicReviewError({
        id,
        publish: publishUpdate
      });
    const type = success ? MSG_TYPES.SUCCESS : MSG_TYPES.ERROR;
    toast(response.message, { type });

    setItemUpdatePublish(null);
    handleClose();
    setLoading(false);
  };

  const renderActionsCell = item => {
    const { id, publish } = item;
    let changeStatusButtonContent = (publish ? 'Ẩn' : 'Hiện') + ' trạng thái';
    return (
      <Stack direction="row" spacing={2} justifyContent="flex-end">
        <CustomButton
          content={changeStatusButtonContent}
          onClick={() => handleClickOpen(item)}
        />
        <CustomButton
          content="Cập nhật"
          onClick={() => {
            router.push(
              {
                pathname: '/review-errors/edit',
                hash: stringify({ id })
              },
              null,
              { shallow: true }
            );
          }}
        />
      </Stack>
    );
  };

  const columns = useMemo(() => {
    return [
      {
        label: 'Stt',
        id: 'index',
        type: 'index',
        minWidth: 70
      },
      {
        label: 'Mã lỗi',
        id: 'code',
        align: 'center',
        minWidth: 70
      },
      {
        label: 'Tên lỗi',
        id: 'name',
        align: 'center',
        minWidth: 70
      },
      {
        label: 'Định dạng loại lỗi',
        id: 'systable_name',
        align: 'center',
        minWidth: 70
      },
      {
        id: 'publish',
        label: 'Hiệu lực',
        minWidth: 70,
        align: 'center',
        type: 'checkbox'
      },
      {
        id: 'actions',
        align: 'right',
        label: 'Thao tác',
        render: item => renderActionsCell(item)
      }
    ];
  }, [router]);

  return (
    <>
      <Head>
        <title>Lỗi duyệt hồ sơ</title>
      </Head>
      <BackdropLoading />
      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Lịch sử mua hồ sơ' }]} />
        }
      >
        <Box fullWidth>
          <form onSubmit={onSubmit}>
            <Stack
              spacing={{ xs: 1, sm: 2, md: 4 }}
              alignItems="flex-start"
              marginTop={2}
            >
              <Stack direction="row" spacing={1}>
                <FormControl style={defaultWidth}>
                  <InputLabel id="publish_status_label">Trạng thái</InputLabel>
                  <Controller
                    name="publish"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="publish_status_label"
                        label="Trạng thái"
                        size={defaultSize}
                      >
                        <MenuItem key={0} value={0}>
                          Tất cả
                        </MenuItem>
                        {publishStatus.map(item => (
                          <MenuItem key={item.value} value={item.value}>
                            {item.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>
                <CustomButton
                  theme="buttonSearchSm"
                  type="submit"
                  content="Tìm kiếm"
                />
                <CustomButton
                  theme="buttonCreateSm"
                  content="Thêm mới"
                  onClick={() => {
                    router.push('/review-errors/add');
                  }}
                />
              </Stack>
            </Stack>
          </form>
        </Box>
      </Page>
      <Box
        fullWidth
        isPadding={false}
        style={{
          marginBottom: -14,
          overflow: 'visible'
        }}
      >
        <SimpleTable
          total={total}
          columns={columns}
          rows={items || []}
          page={1 + Math.floor(getValues('offset') / defaultLimit)}
          count={Math.ceil(total / defaultLimit)}
          onPageChange={onPageChange('page')}
        />
      </Box>

      <Dialog open={openConfirmDialog} keepMounted onClose={handleClose}>
        <DialogTitle>{'Thay đổi trạng thái lỗi duyệt tin'}</DialogTitle>

        <DialogActions>
          <Button onClick={handleClose}>Hủy</Button>
          <Button onClick={() => onUpdatePublish(itemUpdatePublish)}>
            Cập nhật
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default ReviewErrors;
