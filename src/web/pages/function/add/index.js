import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack
} from '@mui/material';
import React, { memo, useState } from 'react';

import { CustomInput } from 'components/common/input';
import { MainContent } from 'components/common';
import { Title } from 'components/common/title';
import { useForm } from 'react-hook-form';

const AddFunction = props => {
  const { register, handleSubmit } = useForm();
  const onSubmit = data => console.log(data);

  const [input, setInput] = useState({
    code: '',
    name: '',
    description: '',
    is_active: 'true'
  });

  // functions
  const handleChange = value => event => {
    setInput({ ...input, [value]: event.target.value });
  };

  return (
    <MainContent>
      <Title name="Chức năng: Thêm mới" />
      <Stack direction="column" spacing={3}>
        <CustomInput
          id="code"
          label="Mã chức năng"
          inputType="code"
          value={input.code}
          onChange={handleChange('code')}
        />
        <CustomInput
          id="keyword"
          label="Tên chức năng"
          value={input.name}
          onChange={handleChange('name')}
        />
        <CustomInput
          id="keyword"
          label="Diễn giải"
          value={input.description}
          onChange={handleChange('description')}
        />
        <FormControl style={{ width: 150 }}>
          <InputLabel id="is-active-label" variant="outlined">
            Active
          </InputLabel>
          <Select
            labelId="is-active-label"
            id="is-active"
            label="Active"
            variant="outlined"
            value={input.is_active}
            onChange={handleChange('is_active')}
          >
            <MenuItem value="true">Đang sử dụng</MenuItem>
            <MenuItem value="false">Không sử dụng</MenuItem>
          </Select>
        </FormControl>
        <Button
          variant="contained"
          onClick={e => {
            e.preventDefault();
            console.log('input', input);
          }}
        >
          Hiển thị
        </Button>
      </Stack>
    </MainContent>
  );
};

export default memo(AddFunction);
