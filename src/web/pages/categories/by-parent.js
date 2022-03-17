import { useEffect, useRef } from 'react';
import { Button, Breadcrumbs, Chip, Stack } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { MainContent } from 'components/layout/common';
import { categoryAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import DataTable from 'components/common/data-table';

const columns = [
  {
    Header: '#',
    headerAlign: 'center',
    align: 'center',
    accessor: 'index',
    width: 70
  },
  {
    Header: 'Tên',
    accessor: 'name',
    width: 100
  },
  {
    Header: 'Mã',
    accessor: 'code',
    width: 50
  },
  {
    Header: 'Mã URL',
    accessor: 'code_url',
    width: 150
  },
  {
    Header: 'Icon',
    accessor: 'icon_url',
    width: 100
  },
  {
    Header: 'Hiệu lực',
    accessor: 'enabled',
    width: 50
  },
  {
    Header: 'Flow',
    accessor: 'flow_id',
    width: 50
  },
  {
    Header: 'Sắp xếp',
    accessor: 'sort',
    width: 50
  }
];

const GetCategories = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const {
    getCategoriesByParentId: { results, loading, message }
  } = useSelector(state => state.category);

  const nameRef = useRef();

  // Effects.
  useEffect(() => {
    getCategoriesByParentId();
  }, []);

  useEffect(() => {
    if (message.type) toast(message.content);
  }, [message.type]);

  // Functions.
  const getCategoriesByParentId = () => {
    const { id, name } = parse(location.hash, { parseNumbers: true });

    nameRef.current = name;

    router.push(
      {
        pathname: '/categories/by-parent',
        hash: stringify({ id })
      },
      undefined,
      { shallow: true }
    );

    dispatch(categoryAction.getCategoriesByParentId.request({ id }));
  };

  // Render.
  return (
    <MainContent>
      <br />

      <Breadcrumbs separator="›" aria-label="breadcrumb">
        <Chip label="Chuyên mục" onClick={() => router.push('/categories')} />
        <Chip label={nameRef.current} onClick={() => 0} />
      </Breadcrumbs>

      <br />

      <Stack direction="row" spacing={2}>
        <h1>Danh sách chuyên mục con</h1>

        <Button
          style={{ height: '3.5rem' }}
          variant="contained"
          onClick={() => router.push('/categories')}
        >
          Back
        </Button>
      </Stack>

      <br />

      {results.length > 0 && (
        <DataTable
          stickyHeader
          mode="none"
          loading={loading}
          columns={columns}
          onChange={() => 0}
          items={results}
        />
      )}
    </MainContent>
  );
};

export default GetCategories;
