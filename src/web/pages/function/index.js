import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField
} from '@mui/material';
import { Check, Close } from '@mui/icons-material';
import {
  DataGridWrapper,
  MainContent,
  SnackbarWrapper
} from '../../components/common';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { CustomInput } from '../../components/common/input';
import { formatInputKeyword } from '../../utils/inputParser';
import { functionAction } from '../../redux/actions';
import { useRouter } from 'next/router';

export const RenderCommand = params => {
  const { id, total_roles } = params.row;
  const handleDelete = e => {
    e.preventDefault();
    dispatch(functionAction.deleteFunctionById.request({ id: e.target.id }));
  };

  return (
    <>
      <Stack direction="row" spacing={2}>
        <Button
          variant="contained"
          color="warning"
          size="small"
          onClick={e => {
            e.preventDefault();
            alert('Sửa ' + `${params.row.id}`);
          }}
        >
          {'Sửa'}
        </Button>

        <Button
          variant="contained"
          color="error"
          size="small"
          onClick={handleDelete}
          disabled={total_roles !== 0}
          id={id}
        >
          {'Xoá'}
        </Button>

        <Button
          variant="contained"
          color="info"
          size="small"
          onClick={e => {
            e.preventDefault();
            console.log('Vai trò: click ' + params.row.is_active);
          }}
        >
          {'Danh sách vai trò'}
        </Button>
      </Stack>
    </>
  );
};

const RenderIsActive = params => {
  return params.row.is_active ? (
    <Check fontSize="large" color="success" />
  ) : (
    <Close fontSize="large" color="error" />
  );
};

const columns = [
  {
    field: 'index',
    align: 'center',
    headerName: 'STT',
    headerAlign: 'center',
    type: 'number',
    minWidth: 50,
    hideSortIcons: true,
    sortable: false
  },
  {
    field: 'code',
    headerName: 'Mã',
    headerAlign: 'center',
    width: 200,
    hideSortIcons: true,
    sortable: false
  },
  {
    field: 'name',
    headerName: 'Tên',
    headerAlign: 'center',
    width: 200,
    hideSortIcons: true,
    sortable: false
  },
  {
    field: 'description',
    headerName: 'Diễn giải',
    headerAlign: 'center',
    width: 350,
    hideSortIcons: true,
    sortable: false
  },
  {
    field: 'is_active',
    align: 'center',
    headerName: 'Trạng thái',
    headerAlign: 'center',
    width: 150,
    hideSortIcons: true,
    sortable: false,
    renderCell: RenderIsActive
  },
  {
    field: 'total_roles',
    align: 'left',
    headerName: 'Số vai trò',
    headerAlign: 'center',
    type: 'number',
    width: 100,
    hideSortIcons: true,
    sortable: false
  },
  {
    field: '',
    headerClassName: {},
    width: 400,
    hideSortIcons: true,
    sortable: false,
    renderCell: RenderCommand
  }
];

const Function = () => {
  const dispatch = useDispatch();


  const router = useRouter();

  // const [isActive, setIsActive] = useState('');

  const [input, setInput] = useState({
    offset: 0,
    limit: 20,
    keyword: '',
    is_active: '',
    test: '',
  });

  useEffect(() => {
    if (Object.getOwnPropertyNames(router.query).length > 0 && functions && functions.isFirstLoad) {
      const params = {
        offset: parseInt(router.query.offset) || 0,
        limit: parseInt(router.query.limit) || 20,
        keyword: router.query.keyword || "",
        is_active: router.query.is_active
      }
      console.log(params);
      getFunctions({ ...params });
      setInput(params);
      console.log(params);
    }
  }, [router.query])


  const functions = useSelector(state => state.func);
  const { message, open } = functions;

  const getFunctions = ({ offset, limit, keyword }) => {
    dispatch(functionAction.getFunctions.request({ offset, limit, keyword }));
  };

  const cleanMessage = () => {
    dispatch(functionAction.cleanMessage());
  };

  const handleChange = value => event => {
    setInput({ ...input, [value]: event.target.value });
  }

  const handlePost = e => {
    e.preventDefault();

    if (input.keyword !== '') {
      input.offset = 0;
    }
    
    router.push({
      query: { ...input }
    })
    
    cleanMessage();
    
    input.keyword = formatInputKeyword({keyword: input.keyword});
    getFunctions({ ...input, offset: 0 })
  }

  const handlePageChange = (e, value) => {
    const newInput = { ...input, offset: (value - 1) * input.limit }
    
    router.push({
      query: { ...newInput }
    });

    setInput(newInput);
    getFunctions(newInput);
  }

  return (
    <MainContent>
      <Stack direction="row" spacing={3}>
        <CustomInput
          id="keyword"
          variant="outlined"
          label="Từ khoá"
          color="primary"
          type="search"
          inputType="code"
          value={input?.keyword || ""}
          placeholder="Nhập từ khoá để tìm kiếm"
          onChange={handleChange("keyword")}
        />
        <Button
          style={{ height: '3.5rem' }}
          variant="contained"
          onClick={handlePost}
        >Hiển thị</Button>

        <FormControl style={{ width: 150 }}>
          <InputLabel id="is-active-label" variant="outlined">Active</InputLabel>
          <Select
            labelId="is-active-label"
            id="is-active"
            label="Active"
            variant="outlined"
            value={input.is_active}
            onChange={handleChange("is_active")}
          >
            <MenuItem value={""}> Không chọn </MenuItem>
            <MenuItem value={"true"}>Đang sử dụng</MenuItem>
            <MenuItem value={"false"}>Không sử dụng</MenuItem>
          </Select>
        </FormControl>
      </Stack>

      <DataGridWrapper
        {...functions}
        columns={columns}
        onChange={handlePageChange}
      />

      {message &&
        <SnackbarWrapper
          key={message.type}
          open={open}
          handleClose={() => cleanMessage}
          color={message.type}
          content={message.content}
        />
      }
    </MainContent>)
}

export default React.memo(Function);
