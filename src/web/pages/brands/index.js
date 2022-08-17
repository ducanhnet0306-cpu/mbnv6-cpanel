import { MainContent } from 'components/layout/common';
import {
  Paper,
  Select,
  Breadcrumbs,
  Chip,
  MenuItem,
  Button,
  Stack,
  FormControl,
  InputLabel,
  Backdrop,
  CircularProgress
} from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import { useRouter } from 'next/dist/client/router';
import { useEffect, useState } from 'react';
import { parse, stringify } from 'query-string';
import { brandAction } from 'redux/actions';
import { DataTable } from 'components/common';
import { toast } from 'react-toastify';
import { formatDateTime } from 'utils';
import { Check, Clear } from '@mui/icons-material';
import { pink } from '@mui/material/colors';
import { Title } from 'components/common';
import useDialog from 'hooks/useDialog';
import { TextField } from '@mui/material';
import { Dialog } from '@mui/material';
import { DialogTitle } from '@mui/material';
import { DialogContent } from '@mui/material';
import { DialogActions } from '@mui/material';

const defaultLimit = 20;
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
  const {
    cpanelBrandsByParentId,
    brandCategoriesParent,
    loading,
    message,
    refesh
  } = useSelector(state => state.brand);
  const { items, page, pageCount } = cpanelBrandsByParentId;
  const router = useRouter();
  const dispatch = useDispatch();
  const columns = [
    {
      Header: 'STT',
      headerAlign: 'center',
      align: 'center',
      accessor: 'index',
      width: 70
    },
    {
      accessor: 'id'
    },
    {
      Header: 'Tên',
      accessor: 'name',
      width: 70
    },
    {
      Header: 'Mã',
      accessor: 'code',
      width: 70
    },
    {
      Header: 'Url',
      accessor: 'code_url',
      width: 70
    },
    {
      Header: 'Icon',
      accessor: 'icon_url',
      width: 70
    },
    {
      Header: 'Hiệu lực',
      accessor: 'enabled',
      width: 70,
      Cell: cell => (
        <>
          {cell.row.values.enabled ? (
            <Check color="success" />
          ) : (
            <Clear sx={{ color: pink[500] }} />
          )}
        </>
      )
    },
    {
      Header: 'Sắp xếp',
      accessor: 'sort',
      width: 70
    },
    {
      Header: 'Ngày cập nhật',
      accessor: 'updated',
      width: 70,
      Cell: cell => <>{formatDateTime(cell.row.values.updated)}</>
    },
    {
      id: 'actions',
      width: '30%',
      Cell: cell => renderFunctions(cell)
    }
  ];

  const renderFunctions = cell => {
    const { id, name, enabled } = cell.row.values;

    return (
      <Stack direction="row" spacing={1}>
        <Button
          color="warning"
          size="small"
          variant="contained"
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
                  brandChild: JSON.stringify(newInput.brandChild)
                })
              },
              null,
              { shallow: true }
            );
          }}
        >
          Model
        </Button>
        <Button
          color="primary"
          size="small"
          variant="contained"
          disabled={enabled}
          onClick={() =>
            dispatch(
              brandAction.enableBrand.request({ id: id, is_enable: true })
            )
          }
        >
          Hiện
        </Button>
        <Button
          color="primary"
          size="small"
          variant="contained"
          disabled={!enabled}
          onClick={() =>
            dispatch(
              brandAction.enableBrand.request({ id: id, is_enable: false })
            )
          }
        >
          Ẩn
        </Button>
        <Button
          color="warning"
          size="small"
          variant="contained"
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
        >
          Sửa
        </Button>
        <Button
          color="error"
          size="small"
          variant="contained"
          onClick={() => dispatch(brandAction.deleteBrand.request({ id: id }))}
        >
          Xóa
        </Button>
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
  const onPageChange = (e, page) => {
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
    <MainContent>
      <br />
      {(input?.type === undefined || input.type === 'brand') && (
        <Title name="Danh sách Brand"></Title>
      )}
      {input?.type !== undefined && input.type === 'model' && (
        <Title name="Danh sách Model"></Title>
      )}
      <br />
      <Backdrop
        open={loading}
        sx={{ zIndex: theme => theme.zIndex.drawer + 1 }}
      >
        <CircularProgress />
      </Backdrop>
      <Paper>
        <Stack direction="row" spacing={2}>
          <FormControl>
            <InputLabel id="status">Trạng thái</InputLabel>
            <Select
              size="small"
              sx={{ width: 200 }}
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
          <FormControl>
            <InputLabel id="category">Chuyên mục</InputLabel>
            <Select
              sx={{ width: 200 }}
              variant="outlined"
              label="Chuyên mục"
              labelId="category"
              size="small"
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

          <Button
            color="primary"
            size="small"
            variant="contained"
            onClick={handleSearch}
          >
            Tìm kiếm
          </Button>
          <Button
            color="warning"
            size="small"
            variant="contained"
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
          >
            Thêm mới
          </Button>
          {input?.type === 'model' && (
            <ModelBulkAdd
              categoryId={categoryId}
              input={input}
              onSuccess={() => getBrands(input)}
            />
          )}
        </Stack>
        <br />
      </Paper>
      <br />
      {input?.brandChild !== undefined && input.brandChild.length > 0 && (
        <Breadcrumbs separator="›" aria-label="breadcrumb">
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
      <DataTable
        columns={columns}
        items={items}
        limit={defaultLimit}
        stickyHeader
        mode="normal"
        onChange={onPageChange}
        page={page}
        pageCount={pageCount}
      />
    </MainContent>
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
      <Button
        color="success"
        size="small"
        variant="contained"
        onClick={() => dialog.show()}
      >
        Thêm mới đồng loạt
      </Button>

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
    <Dialog open={display} maxWidth="xl" fullWidth disableEscapeKeyDown>
      <DialogTitle>Thêm mới đồng loạt</DialogTitle>
      <DialogContent>
        <Stack gap={2} direction="row">
          <TextField
            fullWidth
            label="Tên"
            helperText='(mỗi tên model ngăn cách nhau bởi dấu ",")'
            variant="outlined"
            value={model}
            onChange={e => setModel(e.target.value)}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Stack sx={{ flex: 1 }} gap={2} direction="row" justifyContent="center">
          <Button variant="contained" onClick={_onOk}>
            Xác nhận
          </Button>
          <Button color="error" variant="contained" onClick={dialog.hide}>
            Hủy
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
}
