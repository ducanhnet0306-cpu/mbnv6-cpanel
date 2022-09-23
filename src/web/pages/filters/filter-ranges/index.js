import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import SimpleTable from 'components/common/simple-table-design';
import { parse, stringify } from 'query-string';
import { filterRangeAction } from 'redux/actions';
import { Stack, useMediaQuery } from '@mui/material';
import CustomButton from 'components/common/custom-button';
import { toast } from 'react-toastify';
import { BackdropLoading, Confirmation, Loading } from 'components/common';
import { DeviceWidth } from 'utils';
import Head from 'next/head';

const defaultSpacing = 2;
const BC_data = [{ label: 'Danh sách bộ lọc' }, { label: 'Khoảng giá trị' }];

const FilterRanges = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const { filterRangesByFilterId, message, updateState, refesh } = useSelector(
    state => state.filterRange
  );
  const { loading: updating, message: updateResult } = updateState;
  const { loading, result } = filterRangesByFilterId;
  const [filterId, setFilterId] = useState(undefined);
  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [idToDelete, setIdToDelete] = useState(null);

  // Khi màn hình xoay ngang có height < DeviceWidth.Mobile thì isMobileHorizontal là true
  const isMobileHorizontal = useMediaQuery(
    `(max-height:${DeviceWidth.Mobile}px)`
  );

  useEffect(() => {
    let { id } = parse(location.hash, { parseNumbers: true });
    if (id) {
      dispatch(filterRangeAction.getFilterRangesByFilterId.request({ id: id }));
      setFilterId(id);
    }
  }, []);

  useEffect(() => {
    if (message?.type !== undefined) {
      let { content, type } = message;
      toast(content, { type });
      dispatch(filterRangeAction.clearAllMessage());
    }
  }, [message]);

  useEffect(() => {
    if (updateResult?.type !== undefined) {
      let { type, content } = updateResult;
      toast(content, { type });
      dispatch(filterRangeAction.clearAllMessage());
    }
  }, [updateState]);

  // refesh after delete
  useEffect(() => {
    if (refesh) {
      dispatch(
        filterRangeAction.getFilterRangesByFilterId.request({ id: filterId })
      );
    }
  }, [refesh]);

  // Confirmations delete
  const onDeleteFilterHandler = () => {
    dispatch(filterRangeAction.deleteFilterRange.request({ id: idToDelete }));
    handleClose();
  };

  const onDelete = id => {
    setOpenConfirmation(true);
    setIdToDelete(id);
  };
  const handleClose = () => {
    setOpenConfirmation(false);
    setIdToDelete(0);
  };

  const renderFunction = item => {
    return (
      <>
        <Stack
          direction="row"
          spacing={defaultSpacing}
          justifyContent="flex-end"
        >
          <CustomButton
            content="Sửa"
            onClick={() => {
              router.push(
                {
                  pathname: '/filters/filter-ranges/edit',
                  hash: stringify({ id: item.id })
                },
                null,
                { shallow: true }
              );
            }}
          />
          <CustomButton content="Xóa" onClick={() => onDelete(item.id)} />
        </Stack>
      </>
    );
  };

  const columns = [
    { label: 'Tên', id: 'name', minWidth: 70 },
    { label: 'Giá trị', id: 'value', minWidth: 70 },
    {
      label: 'Khoảng giá trị',
      minWidth: 70,
      id: 'index',
      render: item => {
        return <>{item.from_value + ' -> ' + item.to_value}</>;
      }
    },
    { label: 'Thứ tự', id: 'sort', minWidth: 10 },
    {
      label: 'Thao  tác',
      id: 'functions',
      align: 'right',
      render: item => renderFunction(item)
    }
  ];

  return (
    <>
      <Head>
        <title>Khoảng giá trị</title>
      </Head>
      <BackdropLoading loading={loading} />
      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <Stack direction="row" spacing={defaultSpacing} sx={{ mb: '10px' }}>
          <CustomButton
            theme="buttonBackSm"
            content="Quay lại"
            onClick={() => router.back()}
          />
          <CustomButton
            content="Thêm mới"
            theme="buttonCreateSm"
            onClick={() =>
              router.push(
                {
                  pathname: '/filters/filter-ranges/add',
                  hash: stringify({ id: filterId })
                },
                null,
                { shallow: true }
              )
            }
          />
        </Stack>

        <Box
          fullWidth
          isPadding={false}
          style={{
            marginBottom: -24,
            overflow: isMobileHorizontal ? 'visible' : 'hidden'
          }}
        >
          <SimpleTable columns={columns} rows={result || []} />

          {/* Confirmations */}
          <Confirmation
            title="Xác nhận xóa"
            content="Bạn chắc chắn muốn xóa chứ?"
            open={openConfirmation}
            data={idToDelete}
            onConfirm={onDeleteFilterHandler}
            onCancel={handleClose}
          />
        </Box>
      </Page>
    </>
  );
};

export default FilterRanges;
