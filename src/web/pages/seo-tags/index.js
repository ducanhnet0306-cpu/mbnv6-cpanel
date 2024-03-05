import { useEffect, useState, useCallback } from 'react';
import { stringify } from 'query-string';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { useForm } from 'react-hook-form';
import { Confirmation } from 'components/common';
import { BackdropLoading, CustomButton, SelectFilter } from 'components/common';
import { Stack, FormControl, TextField } from '@mui/material';
import { toast } from 'react-toastify';
import { parseHashLocation } from 'utils/util';
import {
  Box,
  BreadCrumb,
  ButtonFilterWrapper,
  EachRowFilterWrapper,
  Page
} from 'components/layout/common';
import SimpleTable from 'components/common/simple-table-design';
import { useGetCategoryName, useIsMobile } from 'hooks';
import { categoryAction, seoAction, seoTagAction } from 'redux/actions';
import Head from 'next/head';

const defaultSx = { width: 250, background: 'white' };
const defaultSize = 'small';
const defaultLimit = 20;

const keyword_types = [
  { value: 'url', label: 'Url' },
  { value: 'keyword', label: 'Từ khóa' },
  { value: 'name', label: 'Tên' }
];

const SeoTags = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  const isMobile = useIsMobile();
  const getCategoryName = useGetCategoryName();

  const [seoTagIdForDelete, setSeoTagIdForDelete] = useState(null);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);
  const [categories, setCategories] = useState([]);

  const { message, total, loading, seoTags, deletedSuccess } = useSelector(
    state => state.seoTag
  );
  const {
    getCategoryConfig: { getCategoryConfig: categoriesConfigs }
  } = useSelector(state => state.category);

  const {
    getSeoTags: { seoTags: seoTagsConfig }
  } = useSelector(state => state.seo);

  const { control, handleSubmit, reset, getValues, setValue, watch } = useForm({
    defaultValues: {
      category_id: 0,
      offset: 0,
      limit: defaultLimit,
      keyword_type: keyword_types[0].value,
      keyword: ''
    },
    mode: 'onBlur'
  });

  // Effects
  useEffect(() => {
    if (!categoriesConfigs) {
      dispatch(categoryAction.getCategoryConfig.request());
    }
  }, []);

  useEffect(() => {
    if (location.hash) {
      const data = parseHashLocation(location.hash);
      reset({ ...data });
      getAllSeoTags(data);
    }
  }, []);

  useEffect(() => {
    if (categoriesConfigs) {
      const lv1Cate = categoriesConfigs['0']?.childs || [];
      const categories = [{ id: 0, name: 'Tất cả' }];
      lv1Cate.forEach(cat_id => {
        if (categoriesConfigs[cat_id]) {
          categories.push({
            ...categoriesConfigs[cat_id]
          });
        }
      });
      setCategories(categories);
    }
  }, [categoriesConfigs]);

  useEffect(() => {
    if (deletedSuccess) {
      const data = getValues();
      let page = 1 + Math.floor(total / defaultLimit);
      let numberOfRecord = total % defaultLimit;
      let offset = data.offset;

      if (page > 1 && numberOfRecord === 1) {
        offset = data.offset - defaultLimit;
      }

      getAllSeoTags({ ...data, offset });
    }
  }, [deletedSuccess]);

  useEffect(() => {
    if (message.content) {
      const { content, type } = message;
      toast(content, { type });
      handleClean();
    }
  }, [message]);

  useEffect(() => {
    dispatch(seoAction.getSeoTags.request({ category_id: 0 }));
  }, []);

  // Function
  const handleClean = () => {
    dispatch(seoTagAction.cleanMessage());
  };

  const getAllSeoTags = (data, isGetTotal = true) => {
    if (data.offset < 0) data.offset = 0;

    setValue('offset', data.offset);

    router.push({ pathname: '/seo-tags', hash: stringify(data) }, undefined, {
      shallow: true
    });

    dispatch(seoTagAction.getSeoTagsListing.request(data));

    if (isGetTotal) {
      dispatch(seoTagAction.getSeoTagsTotal.request(data));
    }
  };

  const onSubmit = data => {
    getAllSeoTags({ ...data });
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

  const onPageChange = page => {
    const offset = (page - 1) * defaultLimit;
    const data = getValues();
    getAllSeoTags({ ...data, offset }, false);
  };

  const getSeoTagsName = id => {
    return <>{seoTagsConfig.find(item => item.id === id)?.name}</>;
  };

  const handleChange = name => event => {
    setValue(name, event.target.value);
  };

  const handleClick = () => {
    console.log('handleClick');
    dispatch(seoTagAction.putRefreshTag.request());
  };

  // Render
  const renderActions = item => {
    const { id } = item;
    return (
      <Stack direction="row" spacing={2} justifyContent="flex-end">
        <CustomButton
          content="Sửa"
          sx={{ background: '#0096FF' }}
          size="small"
          onClick={e => {
            e.preventDefault();
            router.push(
              { pathname: '/seo-tags/edit', hash: stringify({ id }) },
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

  const columns = [
    {
      label: 'STT',
      type: 'index',
      minWidth: 70
    },
    {
      label: 'Danh mục',
      id: 'category_id',
      minWidth: 50,
      render: item => getCategoryName(item.category_id)
    },
    {
      label: 'Cấp cha',
      id: 'parent_id',
      minWidth: 50,
      render: item => getSeoTagsName(item.parent_id)
    },
    {
      label: 'Danh mục phụ',
      id: 'subcategory_id',
      minWidth: 50,
      render: item => getCategoryName(item.subcategory_id)
    },
    {
      label: 'Từ khóa',
      id: 'keyword',
      minWidth: 50
    },

    {
      label: 'Tên',
      id: 'name',
      minWidth: 50
    },
    {
      label: 'Ngày tạo',
      id: 'created',
      minWidth: 50,
      type: 'datetime'
    },
    {
      label: 'Ngày cập nhật',
      id: 'updated',
      minWidth: 50,
      type: 'datetime'
    },
    {
      id: 'actions',
      label: 'Thao tác',
      align: 'right',
      render: item => renderActions(item)
    }
  ];

  return (
    <>
      <Head>
        <title>Danh sách Seo tags</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page BreadcrumbRender={<BreadCrumb options={[{ label: 'Seo tags' }]} />}>
        <Stack mb={1}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <EachRowFilterWrapper isMobile={isMobile}>
              <SelectFilter
                label="Danh mục"
                value={watch('category_id')}
                onChange={v => setValue('category_id', v)}
                dataSource={categories}
                sx={defaultSx}
                size={defaultSize}
                attribute={{ label: 'name', value: 'id' }}
              />

              <SelectFilter
                label="Loại từ khóa"
                value={watch('keyword_type')}
                onChange={v => setValue('keyword_type', v)}
                dataSource={keyword_types}
                sx={!isMobile ? defaultSx : { width: '100%' }}
                size={defaultSize}
              />

              <FormControl sx={defaultSx}>
                <TextField
                  label="Từ khóa"
                  size={defaultSize}
                  value={watch('keyword')}
                  onChange={handleChange('keyword')}
                />
              </FormControl>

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
                  onClick={() => router.push(router.pathname + '/add')}
                  showOnlyStartIcon={isMobile}
                  sx={isMobile ? { width: '35%' } : null}
                />

                <CustomButton
                  theme="popular"
                  content="Làm mới Tag"
                  // width={150}
                  onClick={handleClick}
                  showOnlyStartIcon={isMobile}
                  sx={isMobile ? { width: '35%' } : null}
                />
              </ButtonFilterWrapper>
            </EachRowFilterWrapper>
          </form>
        </Stack>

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
            onPageChange={onPageChange}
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
