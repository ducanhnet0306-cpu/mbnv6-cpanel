import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Alert, Snackbar, Box, Button, CheckIcon, CloseIcon, FormControl, InputLabel,
  LinearProgress, MenuItem, Pagination, Paper, Select, Stack, TextField
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { functionAction } from '../../redux/actions';
import styles from './chuc-nang.module.scss';

const Function = () => {
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);
  const [isActive, setIsActive] = useState('');
  const [input, setInput] = useState({
    offset: 0,
    limit: 20,
    keyword: '',
  })

  const functions = useSelector((state) => state.func);

  const getFunctions = ({ offset, limit, keyword }) => {
    dispatch(functionAction.getFunctions.request({ offset, limit, keyword }))
  }

  const cleanMessage = () => {
    (dispatch(functionAction.cleanMessage()))
  };

  // useEffect(() => {
  //   if (functions.success) {
  //     getFunctions({ ...input });
  //   }
  // }, [functions.success])

  // useEffect(() => {
  //   handleIsActiveFilter(isActive);
  // }, [isActive])

  // functions
  const handleChange = (value) => (event) => {
    setInput({ ...input, [value]: event.target.value });
  }
  const handleValueChange = (event) => {
    setIsActive(event.target.value)
  }

  // const handleIsActiveFilter = (state) => {
  //   switch (state) {
  //     case '': {
  //       setDataGrid({ ...functions });
  //       break;
  //     }
  //     case 'true': {
  //       let _temp = functions.items.filter(item => item.is_active == true);
  //       setDataGrid({ ...functions, items: [..._temp] });
  //       break;
  //     }

  //     case 'false': {
  //       let _temp = functions.items.filter(item => item.is_active == false);
  //       setDataGrid({ ...functions, items: [..._temp] });
  //       break;
  //     }

  //     default: {
  //       setDataGrid({ ...functions });
  //       break;
  //     }
  //   }
  // }

  const handlePost = (e) => {
    e.preventDefault();
    setOpen(false);
    getFunctions({ ...input, offset: 0 })
  }

  const handleDelete = (e) => {
    e.preventDefault();
    dispatch(functionAction.deleteFunctionById.request({ id: e.target.id }))
  }

  const handlePageChange = (e, value) => {
    const newInput = { ...input, offset: (value - 1) * input.limit }
    setInput(newInput)
    getFunctions(newInput)
  }

  const handleOnClose = () => {
    cleanMessage();
    setOpen(false);
  }

  // render
  const renderButton = (params) => {
    const { id, total_roles } = params.row;
    return <>
      <Stack direction="row" spacing={2}>
        <Button
          variant="contained"
          color="warning"
          size="small"
          onClick={(e) => { e.preventDefault(); alert('Sửa ' + `${params.row.id}`) }}
        >
          {"Sửa"}
        </Button>

        <Button
          variant="contained"
          color="error"
          size="small"
          onClick={handleDelete}
          disabled={total_roles !== 0}
          id={id}
        >
          {"Xoá"}
        </Button>

        <Button
          variant="contained"
          color="info"
          size="small"
          onClick={(e) => { e.preventDefault(); console.log('Vai trò: click ' + params.value.id) }}
        >
          {"Danh sách vai trò"}
        </Button>
      </Stack>
    </>
  }

  const renderIsActive = (params) => {
    return (params.getValue(params.id, 'is_active') == true ? <CheckIcon fontSize="large" color="success" /> : <CloseIcon fontSize="large" color="error" />)
  }

  const columns = [
    { field: 'index', align: 'center', headerName: 'STT', headerAlign: 'center', type: 'number', minWidth: 50, hideSortIcons: true, sortable: false },
    { field: 'code', headerName: 'Mã', headerAlign: 'center', width: 200, hideSortIcons: true, sortable: false },
    { field: 'name', headerName: 'Tên', headerAlign: 'center', width: 200, hideSortIcons: true, sortable: false },
    // { field: 'description', headerName: 'Diễn giải', headerAlign: 'center', width: 350, hideSortIcons: true, sortable: false },
    // {
    //   field: 'is_active', align: 'center', headerName: 'Trạng thái', headerAlign: 'center', width: 150, hideSortIcons: true, sortable: false,
    //   renderCell: renderIsActive,
    // },
    // { field: 'total_roles', align: 'left', headerName: 'Số vai trò', headerAlign: 'center', type: 'number', width: 100, hideSortIcons: true, sortable: false },
    {
      field: '', headerClassName: {}, width: 400, hideSortIcons: true, sortable: false,
      renderCell: renderButton
    }
  ]
  const { items, page, pageCount } = functions;
  const showGrid = items.length > 0;

  return <>
    <Stack direction="row" spacing={3}>
      <TextField
        id="keyword"
        variant="outlined"
        label="Từ khoá"
        color="primary"
        type="search"
        placeholder="Nhập từ khoá để tìm kiếm"
        onChange={handleChange("keyword")}
      />

      <Button
        style={{ height: '3.5rem' }}
        variant='contained'
        onClick={handlePost}
        id="abc"
      >Hiển thị</Button>

      <FormControl style={{ width: 150 }}>
        <InputLabel id="is-active-label" variant="outlined">Active</InputLabel>
        <Select
          labelId="is-active-label"
          id="is-active"
          label="Active"
          variant="outlined"
          value={isActive}
          onChange={handleValueChange}
        >
          <MenuItem value={""}> Không chọn </MenuItem>
          <MenuItem value={"true"}>Đang sử dụng</MenuItem>
          <MenuItem value={"false"}>Không sử dụng</MenuItem>
        </Select>
      </FormControl>
    </Stack>

    <Paper className={styles.dataGridWrapper}>
      <div style={{ height: 2 }}>
        {functions.loading &&
          <Box>
            <LinearProgress />
          </Box>
        }
      </div>
      {showGrid &&
        <DataGrid
          className={styles.dataGrid}
          pageSize={functions.limit}
          columns={columns}
          rows={functions.items}
          hideFooterPagination
          disableColumnMenu
          disableColumnFilter
          disableColumnSelector
          hideFooter
          hideFooterSelectedRowCount
        />
      }
      {showGrid &&
        <Pagination
          className={styles.pagination}
          page={functions.page}
          count={functions.pageCount}
          siblingCount={2}
          boundaryCount={0}
          onChange={handlePageChange}
          color="primary"
          showFirstButton
          showLastButton
          size="medium"
        />}
    </Paper>

    {functions.error &&
      <Snackbar open={open} autoHideDuration={3000} onClose={handleOnClose} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <Alert onClose={handleOnClose} severity="error" variant="filled" sx={{ width: '100%' }}>
          {functions.error}
        </Alert>
      </Snackbar>
    }
    {functions.success &&
      <Snackbar open={open} autoHideDuration={3000} onClose={handleOnClose} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <Alert onClose={handleOnClose} severity="success" variant="filled" sx={{ width: '100%' }}>
          {functions.success}
        </Alert>
      </Snackbar>
    }
  </>
}

export default React.memo(Function);

