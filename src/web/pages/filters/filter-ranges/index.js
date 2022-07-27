import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import SimpleTable from 'components/common/simple-table-design';
import { parse, stringify } from 'query-string';
import { filterRangeAction } from 'redux/actions';
import { Stack } from '@mui/material';
import CustomButton from 'components/common/custom-button';
import { toast } from 'react-toastify';
import { Loading } from 'components/common';

const FilterRanges = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const { filterRangesByFilterId, message, updateState, refesh } = useSelector(
    state => state.filterRange
  );
  const { loading: updating, message: updateResult } = updateState;
  const { loading, result } = filterRangesByFilterId;
  const [filterId, setFilterId] = useState(undefined);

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

  const columns = useMemo(() => {
    return [
      { label: 'Tên', id: 'name', minWidth: 70 },
      { label: 'Giá trị', id: 'value', minWidth: 70 },
      {
        label: 'Khoảng giá trị',
        minWidth: 70,
        render: item => {
          return <>{item.from_value + '->' + item.to_value}</>;
        }
      },
      { label: 'Thứ tự', id: 'sort', minWidth: 10 },
      {
        label: 'Thao  tác',
        id: 'functions',
        align: 'right',
        render: item => (
          <Stack direction="row" spacing={1} justifyContent="flex-end">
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
            <CustomButton
              content="Xóa"
              onClick={() =>
                dispatch(
                  filterRangeAction.deleteFilterRange.request({ id: item.id })
                )
              }
            />
          </Stack>
        )
      }
    ];
  });
  return (
    <Page
      BreadcrumbRender={
        <BreadCrumb
          options={[{ label: 'Bộ lọc' }, { label: 'Khoảng giá trị' }]}
        />
      }
    >
      <Stack direction="row" spacing={1}>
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
      <Loading loading={loading || updating} />
      <br />
      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -24, overflow: 'hidden' }}
      >
        <SimpleTable
          columns={columns}
          rows={result || []}
          page={1}
          count={1}
          onPageChange={() => void 0}
        />
      </Box>
    </Page>
  );
};

export default FilterRanges;
