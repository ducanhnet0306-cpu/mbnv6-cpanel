import { Box, BreadCrumb, Page } from 'components/layout/common';
import {
  Select,
  Breadcrumbs,
  Chip,
  MenuItem,
  Stack,
  FormControl,
  InputLabel
} from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import { useRouter } from 'next/dist/client/router';
import { useEffect, useState } from 'react';
import { parse, stringify } from 'query-string';
import { brandAction } from 'redux/actions';
import {
  BackdropLoading,
  ButtonMain,
  ButtonSecondary,
  Confirmation,
  CustomButton,
  SimpleTable
} from 'components/common';
import { toast } from 'react-toastify';
import useDialog from 'hooks/useDialog';
import { TextField } from '@mui/material';
import { Dialog } from '@mui/material';
import { DialogTitle } from '@mui/material';
import { DialogContent } from '@mui/material';
import { DialogActions } from '@mui/material';
import { useIsMobile } from 'hooks';

const defaultLimit = 20;
const defaultSx = { width: 250, background: 'white' };
const defaultSize = 'small';
const status = [
  {
    value: 0,
    label: 'Tất cả'
  },
  {
    value: 1,
    label: 'Không hiệu lực'
  },
  {
    value: 2,
    label: 'Hiệu lực'
  }
];

let defaultInput = {
  type: 'brand',
  category_id: 0,
  is_enable: 0,
  brandChild: [],
  offset: 0,
  limit: 20
};
const Brands = () => {
  const [input, setInput] = useState(undefined);
  const [isEnable, setIsEnable] = useState(0);
  const [categoryId, setCategoryId] = useState(0);
  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [openBuildUrlConfirmation, setOpenBuildUrlConfirmation] =
    useState(false);
  const [idToDelete, setIdToDelete] = useState(null);
  const [idBuildUrl, setIdBuildUrl] = useState(null);
  const [brandId, setBrandId] = useState(null);
  const [typeBuildUrl, setTypeBuildUrl] = useState(null);
  const {
    cpanelBrandsByParentId,
    brandCategoriesParent,
    loading,
    message,
    refesh
  } = useSelector(state => state.brand);
  const { items, page, pageCount, total } = cpanelBrandsByParentId;
  const router = useRouter();
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

  const onDelete = id => {
    setOpenConfirmation(true);
    setIdToDelete(id);
  };
  const onConfirmDelete = id => {
    setOpenConfirmation(false);
    dispatch(brandAction.deleteBrand.request({ id }));
  };
  const onCancelDelete = () => {
    setOpenConfirmation(false);
    setIdToDelete(null);
  };

  const onBuildUrl = id => {
    setOpenBuildUrlConfirmation(true);
    setIdBuildUrl(id);
  };
  const onConfirmBuildUrl = id => {
    if (typeBuildUrl === 'brand') {
      dispatch(brandAction.buildUrl.request({ brand_id: id, model_id: 0 }));
    } else if (typeBuildUrl === 'model') {
      dispatch(
        brandAction.buildUrl.request({ brand_id: brandId, model_id: id })
      );
    }
    setOpenBuildUrlConfirmation(false);
    toast.success('Đang thực hiện build url');
  };
  const onCancelBuildUrl = () => {
    setOpenBuildUrlConfirmation(false);
    setIdBuildUrl(null);
  };

  const columns = [
    {
      label: 'STT ',
      id: 'index',
      minWidth: 70
    },
    {
      label: 'Tên',
      id: 'name',
      minWidth: 70
    },
    {
      label: 'Mã',
      id: 'code',
      minWidth: 70
    },
    {
      label: 'Url',
      id: 'code_url',
      minWidth: 70
    },
    {
      label: 'Icon',
      id: 'icon_url',
      minWidth: 70
    },
    {
      label: 'Hiệu lực',
      id: 'enabled',
      minWidth: 70,
      type: 'checkbox'
    },
    {
      label: 'Sắp xếp',
      id: 'sort',
      minWidth: 70
    },
    {
      label: 'Ngày cập nhật',
      id: 'updated',
      minWidth: 70,
      type: 'datetime'
    },
    {
      id: 'actions',
      label: 'Thao tác',
      align: 'right',
      minWidth: '30%',
      render: item => renderFunctions(item)
    }
  ];

  const renderFunctions = item => {
    const { id, name, enabled } = item;

    return (
      <Stack direction="row" spacing={1} justifyContent="flex-end">
        <ButtonMain
          content="Build Url"
          size="small"
          onClick={() => onBuildUrl(id)}
        />
        <ButtonSecondary
          content="Model"
          size="small"
          onClick={() => {
            let newInput = {
              ...input,
              type: 'model',
              brandChild: [
                ...input.brandChild,
                {
                  id: id,
                  name: name
                }
              ],
              offset: 0,
              limit: defaultLimit
            };

            router.push(
              {
                pathname: '/brands',
                hash: stringify({
                  ...newInput,
                  brand_id: id,
                  brandChild: JSON.stringify(newInput.brandChild)
                })
              },
              null,
              { shallow: true }
            );
          }}
        />

        <ButtonSecondary
          content="Hiện"
          size="small"
          disabled={enabled}
          onClick={() =>
            dispatch(
              brandAction.enableBrand.request({ id: id, is_enable: true })
            )
          }
        />

        <ButtonSecondary
          content="Ẩn"
          size="small"
          disabled={!enabled}
          onClick={() =>
            dispatch(
              brandAction.enableBrand.request({ id: id, is_enable: false })
            )
          }
        />

        <ButtonSecondary
          content="Sửa"
          size="small"
          onClick={() => {
            router.push(
              {
                pathname: '/brands/edit',
                hash: stringify({ id: id, type: input.type })
              },
              null,
              { shallow: true }
            );
          }}
        />

        <ButtonSecondary
          content="Xóa"
          size="small"
          onClick={() => onDelete(id)}
        />
      </Stack>
    );
  };

  const handleChangeLocationHash = input => {
    router.push(
      {
        pathname: '/brands',
        hash: stringify({
          ...input,
          brandChild: JSON.stringify([...input.brandChild])
        })
      },
      null,
      { shallow: true }
    );
  };
  const onPageChange = page => {
    let offset = page === 1 ? 0 : (page - 1) * defaultLimit;
    handleChangeLocationHash({
      ...input,
      offset: offset,
      limit: defaultLimit
    });
  };

  useEffect(() => {
    dispatch(brandAction.getBrandCategoriesParent.request());
  }, []);

  useEffect(() => {
    if (input) {
      getBrands(input);
    }
  }, [input]);

  useEffect(() => {
    // set category_id lần đầu tiên khi load trang
    if (brandCategoriesParent.length > 0 && categoryId == 0) {
      setCategoryId(brandCategoriesParent[0].id);
    }
  }, [brandCategoriesParent]);

  useEffect(() => {
    if (input) {
      getBrands(input);
    }
  }, [refesh]);

  useEffect(() => {
    if (message) {
      let { type, content } = message;
      toast(content, { type });
      dispatch(brandAction.clearMessage());
    }
  }, [message]);

  useEffect(() => {
    // khi location.hash thay đổi thì sẽ get lại data
    if (location.hash) {
      let params = parse(location.hash, { parseNumbers: true });

      if (params.brandChild) {
        params.brandChild = JSON.parse(params.brandChild);
      }
      if (params.category_id) {
        setCategoryId(params.category_id);
      }
      if (params.is_enable) {
        setIsEnable(params.is_enable);
      }
      if (params.brand_id) {
        setBrandId(params.brand_id);
      }
      if (params.type) {
        setTypeBuildUrl(params.type);
      }
      setInput({
        ...params
      });
    } else {
      dispatch(brandAction.clearDataCpanelGetBrandsByParentId());
    }
  }, [location.hash]);

  const handleSearch = () => {
    if (input !== undefined) {
      defaultInput = {
        ...defaultInput,
        ...input
      };
    }
    handleChangeLocationHash({
      ...defaultInput,
      is_enable: isEnable,
      category_id: categoryId,
      offset: 0,
      limit: defaultLimit
    });
  };

  const getBrands = input => {
    let { type, category_id, brandChild, offset, limit, is_enable } = input;

    if (type === 'model') {
      if (brandChild[brandChild.length - 1].id > 0) {
        dispatch(
          brandAction.cpanelGetBrandsByParentId.request({
            id: brandChild[brandChild.length - 1].id,
            offset: offset,
            limit: limit,
            is_enable: is_enable
          })
        );
      }
    } else {
      dispatch(
        brandAction.cpanelGetBrandsByParentId.request({
          id: category_id,
          offset: offset,
          limit: limit,
          is_enable: is_enable
        })
      );
    }
  };
  return (
    <Page
      BreadcrumbRender={
        <BreadCrumb
          options={[
            input?.type === undefined || input.type === 'brand'
              ? { label: 'Danh sách Brand' }
              : { label: 'Danh sách Model' }
          ]}
        />
      }
    >
      <BackdropLoading loading={loading} />
      <Stack direction="row" spacing={2} sx={{ marginBottom: 1 }}>
        <FormControl size={defaultSize} sx={defaultSx}>
          <InputLabel id="status">Trạng thái</InputLabel>
          <Select
            variant="outlined"
            labelId="status"
            label="Trạng thái"
            color="primary"
            value={isEnable}
            onChange={e => setIsEnable(e.target.value)}
          >
            {status.map(option => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size={defaultSize} sx={defaultSx}>
          <InputLabel id="category">Chuyên mục</InputLabel>
          <Select
            variant="outlined"
            label="Chuyên mục"
            labelId="category"
            color="primary"
            disabled={input?.type !== undefined && input.type === 'model'}
            value={
              categoryId > 0
                ? brandCategoriesParent.length > 0
                  ? categoryId
                  : ''
                : ''
            }
            onChange={e => setCategoryId(e.target.value)}
          >
            {brandCategoriesParent.length > 0 &&
              brandCategoriesParent.map(option => (
                <MenuItem key={option.id} value={option.id}>
                  {option.name}
                </MenuItem>
              ))}
          </Select>
        </FormControl>

        <CustomButton
          content="Tìm kiếm"
          theme="buttonSearchSm"
          size="small"
          onClick={handleSearch}
          showOnlyStartIcon={isMobile}
        />

        {input?.type === 'model' && (
          <ModelBulkAdd
            categoryId={categoryId}
            input={input}
            onSuccess={() => getBrands(input)}
          />
        )}

        <CustomButton
          content="Thêm mới"
          theme="buttonCreateSm"
          sx={{ mb: '10px' }}
          size="small"
          onClick={() => {
            let params = {
              type: 'brand',
              category_id: categoryId,
              parent_id: 0
            };
            if (input?.type !== undefined && input.type === 'model') {
              params = {
                ...params,
                type: 'model',
                parent_id: input.brandChild[input.brandChild.length - 1].id
              };
            }
            router.push(
              {
                pathname: '/brands/add',
                hash: stringify({ ...params })
              },
              null,
              { shallow: true }
            );
          }}
        />
      </Stack>
      {input?.brandChild !== undefined && input.brandChild.length > 0 && (
        <Breadcrumbs
          separator="›"
          aria-label="breadcrumb"
          sx={{ marginBottom: 1 }}
        >
          <Chip
            label="Chuyên mục"
            onClick={() =>
              handleChangeLocationHash({
                ...input,
                type: 'brand',
                brandChild: [],
                offset: 0,
                limit: defaultLimit
              })
            }
          />
          {input.brandChild.map(child => (
            <Chip
              key={child.id}
              label={child.name}
              onClick={() => {
                let newBrandChild = input.brandChild.slice(
                  0,
                  input.brandChild.indexOf(child) + 1
                );
                handleChangeLocationHash({
                  ...input,
                  type: 'model',
                  brandChild: [...newBrandChild]
                });
              }}
            />
          ))}
        </Breadcrumbs>
      )}
      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -14, overflow: 'visible' }}
      >
        <SimpleTable
          columns={columns}
          rows={items}
          onPageChange={onPageChange}
          page={page}
          count={pageCount}
          total={total}
        />
      </Box>

      {/* Confirmations */}
      <Confirmation
        title="Xác nhận xóa"
        content="Bạn chắc chắn muốn xóa chứ?"
        open={openConfirmation}
        data={idToDelete}
        onConfirm={onConfirmDelete}
        onCancel={onCancelDelete}
      />
      <Confirmation
        title="Xác nhận Build Url"
        content="Bạn chắc chắn muốn Build Url?"
        open={openBuildUrlConfirmation}
        data={idBuildUrl}
        onConfirm={onConfirmBuildUrl}
        onCancel={onCancelBuildUrl}
      />
    </Page>
  );
};

export default Brands;

function ModelBulkAdd({ categoryId, input, onSuccess }) {
  const dispatch = useDispatch();
  const { addBulkModel } = useSelector(state => state.brand);

  const parent_id = input.brandChild[input.brandChild.length - 1].id;
  const category_id = categoryId;

  const dialog = useDialog();

  // Handle error of addBulkModel action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = addBulkModel;
    if (!loading && type) {
      toast.error(message);
      dispatch(brandAction.clearMsg.clear('addBulkModel'));
    }
  }, [addBulkModel.loading]);

  // Handle success of addBulkModel action
  useEffect(() => {
    const { result } = addBulkModel;
    if (result) {
      const { message } = result;
      toast.success(message);
      dispatch(brandAction.clearMsg.clear('addBulkModel'));
      dialog.hide();
      if (onSuccess) {
        onSuccess();
      }
    }
  }, [addBulkModel.result]);

  const addBulk = name => {
    dispatch(
      brandAction.addBulkModel.request({
        category_id,
        parent_id,
        name
      })
    );
  };

  return (
    <>
      <CustomButton
        content="Thêm mới đồng loạt   "
        size="small"
        theme="buttonCreateSm"
        onClick={() => dialog.show()}
      />

      <BulkAddForm dialog={dialog} onOk={addBulk} />
    </>
  );
}

function BulkAddForm(props) {
  const { dialog, onOk } = props;
  const { display } = dialog.state;

  const [model, setModel] = useState('');

  useEffect(() => {
    if (display) setModel('');
  }, [display]);

  const _onOk = () => onOk(model);

  return (
    <Dialog open={display} maxWidth="md" fullWidth disableEscapeKeyDown>
      <DialogTitle sx={{ padding: '8px 24px' }}>Thêm mới đồng loạt</DialogTitle>
      <DialogContent>
        <Stack gap={2} direction="row" mt={1}>
          <TextField
            fullWidth
            label="Tên"
            helperText='(mỗi tên model ngăn cách nhau bởi dấu ",")'
            variant="outlined"
            value={model}
            onChange={e => setModel(e.target.value)}
            size={defaultSize}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Stack sx={{ flex: 1 }} gap={2} direction="row" justifyContent="center">
          <CustomButton content="Xác nhận" onClick={_onOk} />
          <CustomButton content="Hủy" onClick={dialog.hide} />
        </Stack>
      </DialogActions>
    </Dialog>
  );
}
