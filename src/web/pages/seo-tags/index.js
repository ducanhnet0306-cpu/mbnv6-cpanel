import { useEffect, useState, useMemo, useCallback } from 'react';
import { parse, stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Confirmation } from 'components/common';
import {
  BackdropLoading,
  CustomButton,
  Modal,
  SelectFilter,
  SimpleButtonGroup,
  Truncate
} from 'components/common';
import * as yup from 'yup';
import {
  dateOnlyFormat,
  DATE_RANGE_TYPES,
  FilterKeys,
  formatDateTime,
  formatOnlyNumber
} from 'utils';
import {
  Button,
  FormControl,
  TextField,
  Stack,
  Typography,
  Autocomplete,
  InputAdornment,
  Grid,
  Collapse,
  Dialog,
  DialogTitle,
  DialogActions,
  DialogContent,
  DialogContentText
} from '@mui/material';
import { toast } from 'react-toastify';
import { DateFilterForm } from 'components/common/date-filter';
import { UrlConst } from 'resources';
import useGetUsernameById from 'hooks/useGetUsernameById';
import Link from 'next/link';
import {
  getStatus,
  getProcessState,
  getServices,
  parseHashLocation
} from 'utils/util';
import {
  Box,
  BreadCrumb,
  ButtonFilterWrapper,
  EachRowFilterWrapper,
  Page
} from 'components/layout/common';
import SimpleTable from 'components/common/simple-table-design';
import KeyboardDoubleArrowDownIcon from '@mui/icons-material/KeyboardDoubleArrowDown';
import KeyboardDoubleArrowUpIcon from '@mui/icons-material/KeyboardDoubleArrowUp';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import FilterButton from 'components/common/filter-button';
import { useIsMobile } from 'hooks';
import { seoTagAction } from 'redux/actions';

const defaultSx = { width: 300, background: 'white' };
const defaultSxFilterInput = { width: 550 };
const defaultSize = 'small';
const defaultLimit = 20;

const category_id = [{ value: 0, label: 'Tất cả' }];

const SeoTags = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  const isMobile = useIsMobile();

  const [seoTagIdForDelete, setSeoTagIdForDelete] = useState(null);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);

  const { message, total, loading, seoTags, deletedSuccess } = useSelector(
    state => state.seoTag
  );

  const { control, handleSubmit, reset, getValues, setValue, watch } = useForm({
    defaultValues: {
      category_id: 0,
      offset: 0,
      limit: defaultLimit
    },
    mode: 'onBlur'
  });
  console.log(total);
  // Effects
  useEffect(() => {
    if (location.hash) {
      const data = parseHashLocation(location.hash, ['category_id']);
      reset(data);
      getAllSeoTags(data);
    }
  }, []);

  useEffect(() => {
    const data = getValues();
    if (deletedSuccess) {
      let page = 1 + Math.floor(total / defaultLimit);
      let numberOfRecord = total % defaultLimit;
      let offset = data.offset;

      if (page > 1 && numberOfRecord === 1) {
        offset = data.offset - defaultLimit;
      }

      getAllSeoTags({
        category_id: data.category_id,
        limit: data.limit,
        offset: offset
      });
    }
  }, [deletedSuccess]);

  useEffect(() => {
    if (message.content) {
      const { content, type } = message;
      toast(content, { type });
      handleClean();
    }
  }, [message]);

  // Function
  const handleClean = () => {
    dispatch(seoTagAction.cleanMessage());
  };

  const getAllSeoTags = ({ category_id, limit, offset, isTotal = true }) => {
    if (offset < 0) offset = 0;

    setValue('offset', offset);

    router.push(
      {
        pathname: '/seo-tags',
        hash: stringify({ category_id, limit, offset })
      },
      undefined,
      { shallow: true }
    );

    dispatch(
      seoTagAction.getSeoTagsListing.request({
        category_id,
        limit,
        offset
      })
    );
    if (isTotal) {
      dispatch(seoTagAction.getSeoTagsTotal.request({ category_id }));
    }
  };
  const onSubmit = () => {
    const data = getValues();
    console.log(data);
    getAllSeoTags({
      category_id: data.category_id,
      limit: defaultLimit,
      offset: 0
    });
  };

  // Delete function
  const onDeleteSeoTag = useCallback(id => {
    console.log(id);
    setSeoTagIdForDelete(id);
    setOpenConfirmDelete(true);
  });

  const onConfirmDelete = id => {
    setOpenConfirmDelete(false);
    dispatch(seoTagAction.deleteSeoTag.request({ id }));
  };

  const onCancelDelete = () => {
    setSeoTagIdForDelete(null);
    setOpenConfirmDelete(false);
  };

  const handleGet = () => {
    const data = getValues();
    return v =>
      getAllSeoTags({
        category_id: data.category_id,
        limit: defaultLimit,
        offset: (v - 1) * defaultLimit,
        isTotal: false
      });
  };

  // Render
  const renderActions = item => {
    const { id } = item;
    return (
      <Stack direction="row" spacing={2} justifyContent="center">
        <CustomButton
          content="Sửa"
          sx={{ background: '#0096FF' }}
          size="small"
          onClick={e => {
            e.preventDefault();
            router.push(
              {
                pathname: '/seo-tags/edit',
                hash: stringify({ id })
              },
              null,
              { shallow: true }
            );
          }}
        />

        <CustomButton
          content="Xóa"
          sx={{ background: '#47B5FF' }}
          size="small"
          onClick={() => onDeleteSeoTag(id)}
        />
      </Stack>
    );
  };

  const columns = useMemo(() => [
    {
      label: 'STT',
      headerAlign: 'center',
      align: 'center',
      type: 'index',
      minWidth: 70
    },
    {
      label: 'Danh sách',
      id: 'category_id',
      align: 'center',
      minWidth: 50
    },
    {
      label: 'Từ khóa',
      id: 'name',
      minWidth: 50
    },
    {
      label: 'Ngày tạo',
      id: 'created',
      minWidth: 50,
      align: 'center',
      type: 'datetime'
    },
    {
      label: 'Ngày cập nhật',
      id: 'updated',
      align: 'center',
      minWidth: 50,
      type: 'datetime'
    },
    {
      id: 'actions',
      label: 'Thao tác',
      headerAlign: 'right',
      align: 'center',
      render: item => renderActions(item)
    }
  ]);

  return (
    <>
      <Page BreadcrumbRender={<BreadCrumb options={[{ label: 'Seo tags' }]} />}>
        <Stack mb={1}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <EachRowFilterWrapper isMobile={isMobile}>
              <SelectFilter
                label="Loại Seo tags"
                value={watch('category_id')}
                onChange={v => setValue('category_id', v)}
                dataSource={category_id}
                sx={defaultSx}
                size={defaultSize}
              />
              <ButtonFilterWrapper>
                <CustomButton
                  type="submit"
                  content="Tìm kiếm"
                  theme="buttonSearchSm"
                  showOnlyStartIcon={isMobile}
                  sx={isMobile ? { width: '35%' } : null}
                />
                <CustomButton
                  theme="buttonCreateSm"
                  content="Thêm mới"
                  showOnlyStartIcon={isMobile}
                  onClick={e => {
                    e.preventDefault();
                    router.push({
                      pathname: '/seo-tags/add'
                    });
                  }}
                  sx={isMobile ? { width: '35%' } : null}
                />
              </ButtonFilterWrapper>
            </EachRowFilterWrapper>
          </form>
        </Stack>
        <BackdropLoading loading={loading} />
        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, overflow: 'visible' }}
        >
          <SimpleTable
            columns={columns}
            rows={seoTags}
            count={Math.ceil(total / defaultLimit)}
            page={1 + Math.floor(watch('offset') / defaultLimit)}
            total={total}
            onPageChange={handleGet('page')}
          />
        </Box>
      </Page>
      {/* Confirmations */}
      <Confirmation
        title="Xác nhận xóa"
        content="Bạn chắc chắn muốn xóa Seo-tag chứ?"
        open={openConfirmDelete}
        data={seoTagIdForDelete}
        onConfirm={onConfirmDelete}
        onCancel={onCancelDelete}
      />
    </>
  );
};

export default SeoTags;
