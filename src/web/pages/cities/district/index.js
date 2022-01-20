import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack
} from '@mui/material';

import { SnackbarWrapper, Title } from 'components/common';
import DataTable from 'components/common/data-table';
import React, { memo, useEffect, useMemo, useState } from 'react';
import { parse, stringify } from 'query-string';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { MainContent } from 'components/layout/common';
import { cityAction } from 'redux/actions';
import { Breadcrumbs, Typography, Link } from '@mui/material';

export const RenderCommand = ({ cell, dispatch, router }) => {
  const { id, total_roles } = cell.row.values;

  const handleDelete = e => {
    console.log(id);
    e.preventDefault();
    dispatch(cityAction.deleteCityById.request({ id: id }));
  };
  return (
    <>
      <Stack direction="row" spacing={2}>
        <Button
          color="warning"
          size="small"
          variant="contained"
          onClick={e => {
            e.preventDefault();
            router.push(
              {
                pathname: '/cities/district/edit',
                hash: stringify({ id })
              },
              null,
              { shallow: true }
            );
          }}
        >
          {'Sửa'}
        </Button>

        <Button
          color="error"
          size="small"
          variant="contained"
          onClick={handleDelete}
        >
          {'Xoá'}
        </Button>
      </Stack>
    </>
  );
};

// Render
function GetCitiesByParentId(props) {
  const dispatch = useDispatch();

  const router = useRouter();

  const { getCities, cities, loading, message, open } = useSelector(
    state => state.cities
  );

  const [parentId, setParentId] = useState({
    parent_id: undefined
  });

  const [district, setDistrict] = useState({
    parent_id: 0
  });

  const handleChangeCity = (event, value) => {
    const parent_id = event.target.value.id;
    router.push(
      {
        pathname: '/cities/district',
        hash: stringify({ parent_id })
      },
      null,
      { shallow: true }
    );

    setParentId({ parent_id });
    setDistrict(event.target.value);
  };

  const getDistrict = parentId => {
    dispatch(cityAction.getCitiesByParentId.request(parentId));
  };

  const getCity = () => {
    dispatch(cityAction.getCities.request());
  };

  const cleanMessage = () => {
    dispatch(cityAction.cleanMessage());
  };

  useEffect(() => {
    getDistrict(parentId);
  }, [parentId]);

  useEffect(() => {
    getCity();
    if (location.hash) {
      const params = parse(location.hash, { parseNumbers: true });
      setParentId(params);
    }
  }, []);

  const columns = useMemo(
    () => [
      {
        Header: 'ID',
        accessor: 'id',
        width: 100
      },
      {
        Header: 'Mã',
        accessor: 'code',
        width: 100
      },
      {
        Header: 'Mã-Url',
        accessor: 'code_url',
        width: 100
      },
      {
        Header: 'Quận/Huyện',
        accessor: 'name',
        width: 170
      },
      {
        id: 'commands',
        Header: '',
        Cell: cell => RenderCommand({ cell, dispatch, router })
      }
    ],
    []
  );

  const cities_2 = getCities.response || [];

  return (
    <MainContent>
      <div style={{ paddingTop: 15 }}>
        <Title
          name="Danh sách Quận/Huyện"
          url={{ pathname: '/cities/district' }}
        />
        <Stack direction="row" spacing={3}>
          <Button
            variant="contained"
            onClick={e => {
              e.preventDefault();
              router.push(
                {
                  pathname: '/cities/district/add',
                  hash: stringify(parentId)
                },
                null,
                { shallow: true }
              );
            }}
          >
            Thêm mới
          </Button>
        </Stack>
        <Breadcrumbs separator="››" aria-label="breadcrumb">
          <FormControl variant="standard" sx={{ m: 1, minWidth: 120 }}>
            <InputLabel id="demo-simple-select-label">Tỉnh/Thành</InputLabel>
            <Select
              labelId="demo-simple-select-label"
              id="demo-simple-select"
              label="Tỉnh/Thành"
              onChange={handleChangeCity}
              value={district}
            >
              {cities_2.map((item, key) => {
                return (
                  <MenuItem value={item} key={key}>
                    {item.name}
                  </MenuItem>
                );
              })}
            </Select>
          </FormControl>
          <Typography color="primary" variant="h5">
            {district.name}
          </Typography>
        </Breadcrumbs>
        <DataTable
          stickyHeader
          {...cities}
          loading={loading}
          columns={columns}
          onChange={() => {}}
          mode="unlimited"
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
      </div>
    </MainContent>
  );
}

export default memo(GetCitiesByParentId);
