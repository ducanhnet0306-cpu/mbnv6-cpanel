const { Title } = require('components/common');
import { Button, Stack } from '@mui/material';
import { Box } from '@mui/system';
import { Confirmation, DataTable, RenderDate } from 'components/common';
import { useMemo, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { categoryAction } from 'redux/actions';
import { defaultDateFormat, MSG_TYPES } from 'utils';
import { toast } from 'react-toastify';

const defaultSpacing = 3;

const CategoryBrands = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [idToDelete, setIdToDelete] = useState(null);

  const {
    getCategoryBrands: { getCategoryBrands },
    loading,
    deleteCategoryBrand: deleteCategoryBrandMessage
  } = useSelector(state => state.category);

  const renderCategoryBrands = () => {
    dispatch(categoryAction.getCategoryBrands.request());
  };

  useEffect(() => {
    renderCategoryBrands();
  }, []);

  // Delete message.
  useEffect(() => {
    if (deleteCategoryBrandMessage.content) {
      const { content, type } = deleteCategoryBrandMessage;
      toast(content, { type });
      if (type === MSG_TYPES.SUCCESS) {
        renderCategoryBrands();
      }
    }
  }, [deleteCategoryBrandMessage]);

  const onDelete = useCallback(category_id => {
    setOpenConfirmation(true);
    setIdToDelete(category_id);
  });

  const onConfirmDelete = category_id => {
    setOpenConfirmation(false);
    dispatch(categoryAction.deleteCategoryBrand.request({ id: category_id }));
  };

  const onCancelDelete = () => {
    setOpenConfirmation(false);
    setIdToDelete(null);
  };

  const columns = useMemo(() => [
    { accessor: 'category_id', Header: 'ID' },
    { Header: 'Tên', accessor: 'category_name', width: 170 },
    {
      Header: 'Ngày bắt đầu',
      accessor: 'created',
      Cell: ({ cell }) => RenderDate({ cell, dateFormat: defaultDateFormat })
    },
    {
      id: 'commands',
      Header: '',
      Cell: cell => {
        const { category_id } = cell.row.values;
        return (
          <Stack spacing={defaultSpacing} direction="row">
            <Button
              color="error"
              variant="outlined"
              onClick={() => onDelete(category_id)}
            >
              Xoá
            </Button>
          </Stack>
        );
      }
    }
  ]);

  return (
    <Box m={4}>
      <Title name="Chuyên mục sử dụng brands" />

      <Stack spacing={defaultSpacing} direction="row" sx={{ marginTop: 3 }}>
        <Button
          variant="outlined"
          onClick={e => {
            e.preventDefault();
            //let site_id = getValues('site_id');
            router.push({
              pathname: '/categories/category-brands/add'
              //hash: stringify({ site_id: site_id })
            });
          }}
        >
          Thêm mới
        </Button>
      </Stack>

      <DataTable
        stickyHeader
        mode="none"
        loading={loading}
        columns={columns}
        onChange={() => 0}
        items={getCategoryBrands}
      />

      <Confirmation
        title="Xác nhận xóa"
        content="Bạn chắc chắn muốn xóa chứ?"
        open={openConfirmation}
        data={idToDelete}
        onConfirm={onConfirmDelete}
        onCancel={onCancelDelete}
      />
    </Box>
  );
};

export default CategoryBrands;
