import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack
} from '@mui/material';
import DataTable, { RenderIsActive } from '../../components/common/data-table';
import { MainContent, SnackbarWrapper } from '../../components/common';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useMemo, useState } from 'react';

import { CustomInput } from '../../components/common/input';
import { Title } from '../../components/common/title';
import { formatInputKeyword } from '../../utils/inputParser';
import { functionAction } from '../../redux/actions';
import { useRouter } from 'next/router';

export const RenderCommand = ({ cell }) => {
  const { id, total_roles } = cell.row.values;
  const handleDelete = e => {
    e.preventDefault();
    dispatch(functionAction.deleteFunctionById.request({ id: e.target.id }));
  };

  return (
    <>
      <Stack direction="row" spacing={2}>
        <Button
          color='warning'
          size='small'
          variant='contained'
          onClick={e => {
            e.preventDefault();
            console.log('Sửa: click ', id);
          }}
        >
          {'Sửa'}
        </Button>

        <Button
          color='error'
          size='small'
          variant='contained'
          onClick={handleDelete}
          disabled={total_roles !== 0}
        >
          {'Xoá'}
        </Button>

        <Button
          color='info'
          size='small'
          variant='contained'
          onClick={e => {
            e.preventDefault();
            console.log('Vai trò: click ', id);
          }}
        >
          {'Danh sách vai trò'}
        </Button>
      </Stack>
    </>
  );
};

const Function = () => {
  const dispatch = useDispatch();

  const router = useRouter();

  const [input, setInput] = useState({
    offset: 0,
    limit: 20,
    keyword: '',
    is_active: ''
  });

  useEffect(() => {
    if (
      Object.getOwnPropertyNames(router.query).length > 0 &&
      functions &&
      functions.isFirstLoad
    ) {
      const params = {
        offset: parseInt(router.query.offset) || 0,
        limit: parseInt(router.query.limit) || 20,
        keyword: router.query.keyword || '',
        is_active: router.query.is_active
      };
      getFunctions({ ...params });
      setInput(params);
    }
  }, [router.query]);

  const functions = useSelector(state => state.func);
  const { message, open, items } = functions;

  const getFunctions = ({ offset, limit, keyword, is_active }) => {
    dispatch(
      functionAction.getFunctions.request({ offset, limit, keyword, is_active })
    );
  };

  const cleanMessage = () => {
    dispatch(functionAction.cleanMessage());
  };

  const handleChange = value => event => {
    setInput({ ...input, [value]: event.target.value });
  };

  const handlePost = e => {
    e.preventDefault();

    if (input.keyword !== '') {
      input.offset = 0;
    }

    router.push({
      query: { ...input }
    });

    cleanMessage();

    input.keyword = formatInputKeyword({ keyword: input.keyword });
    getFunctions({ ...input, offset: 0 });
  };

  const handlePageChange = (e, value) => {
    const newInput = { ...input, offset: (value - 1) * input.limit };

    router.push({
      query: { ...newInput }
    });

    setInput(newInput);
    getFunctions(newInput);
  };

  const columns = useMemo(
    () => [
      {
        Header: '#',
        headerAlign: 'center',
        align: 'center',
        accessor: 'index',
        width: 100
      },
      {
        accessor: 'id',
        Header: 'ID'
      },
      {
        Header: 'Mã',
        accessor: 'code'
      },
      {
        Header: 'Tên',
        accessor: 'name'
      },
      {
        Header: 'Diễn giải',
        accessor: 'description'
      },
      {
        Header: 'Trạng thái',
        accessor: 'is_active',
        headerAlign: 'center',
        align: 'center',
        Cell: RenderIsActive
      },
      {
        Header: 'Số vai trò',
        accessor: 'total_roles'
      },
      {
        id: 'commands',
        Header: '',
        Cell: RenderCommand
      }
    ],
    []
  );

  return (
    <MainContent>
      <Title name='Chức năng' />
      <Stack direction='row' spacing={3}>
        <CustomInput
          id='keyword'
          variant='outlined'
          label='Từ khoá'
          color='primary'
          type='search'
          inputType='code'
          value={input?.keyword || ''}
          placeholder='Nhập từ khoá để tìm kiếm'
          onChange={handleChange('keyword')}
        />
        <Button
          style={{ height: '3.5rem' }}
          variant="contained"
          onClick={handlePost}
        >
          Hiển thị
        </Button>

        <FormControl style={{ width: 150 }}>
          <InputLabel id='is-active-label' variant='outlined'>
            Active
          </InputLabel>
          <Select
            labelId='is-active-label'
            id='is-active'
            label='Active'
            variant='outlined'
            value={input.is_active}
            onChange={handleChange('is_active')}
          >
            <MenuItem value={''}> Không chọn </MenuItem>
            <MenuItem value={'true'}>Đang sử dụng</MenuItem>
            <MenuItem value={'false'}>Không sử dụng</MenuItem>
          </Select>
        </FormControl>
      </Stack>

      <DataTable
        leading={true}
        columns={columns}
        {...functions}
        onChange={handlePageChange}
      />

      {message && (
        <SnackbarWrapper
          key={message.type}
          open={open}
          handleClose={() => cleanMessage}
          color={message.type}
          content={message.content}
        />
      )}
    </MainContent>
  );
};

export default Function;
