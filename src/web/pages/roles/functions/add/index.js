import * as yup from 'yup';
import { useEffect } from 'react';
import { parse, stringify } from 'query-string';
import {
  Button,
  Container,
  Divider,
  MenuItem,
  Stack,
  TextField
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { MainContent } from 'components/layout/common';
import { resources } from 'resources';
import { functionAction, roleFunctionAction } from 'redux/actions';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';

const addFunctionSchema = yup
  .object()
  .shape({
    function_id: yup.string().required(resources.func.functionNameIsRequired)
  })
  .required();

const AddFunction = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const {
    functions: { items }
  } = useSelector(state => state.func);

  const {
    addFunctionToRole: { message }
  } = useSelector(state => state.roleFunction);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(addFunctionSchema),
    mode: 'onBlur',
    defaultValues: {
      function_id: ''
    }
  });

  // Effects.
  useEffect(() => {
    let offset = 0;
    let limit = 1000;
    let keyword = '';
    let is_active = true;

    dispatch(
      functionAction.getFunctions.request({ offset, limit, keyword, is_active })
    );
  }, []);

  useEffect(() => {
    if (message.type) toast(message.content);
  }, [message.type]);

  const onSubmit = (data, e) => {
    e.preventDefault();

    const { roleId } = parse(location.hash, { parseNumbers: true });

    dispatch(
      roleFunctionAction.addFunctionToRole.request({ roleId: roleId, ...data })
    );

    reset(
      { ...null },
      {
        keepDirty: false,
        keepDefaultValues: true,
        keepValues: false
      }
    );
  };

  // Render.
  return (
    <MainContent>
      <Container maxWidth="sm">
        <h1>Thêm chức năng</h1>

        <br />

        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={2} divider={<Divider flexItem />}>
            <>
              <Controller
                name="function_id"
                control={control}
                render={({ field }) => (
                  <TextField
                    select
                    {...field}
                    id={field.name}
                    label="Chức năng"
                    error={!!errors.function_id}
                    helperText={
                      errors.function_id ? errors.function_id?.message : ''
                    }
                    inputRef={field.ref}
                  >
                    {items.map(x => (
                      <MenuItem key={'func-' + x.id} value={x.id}>
                        {x.name}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </>

            <Button
              type="submit"
              sx={{ height: '3.5rem' }}
              variant="contained"
              color="primary"
              disabled={!isDirty || isSubmitting}
            >
              Thêm mới
            </Button>

            <Button
              style={{ height: '3.5rem' }}
              variant="contained"
              onClick={() => router.back()}
            >
              Back
            </Button>
          </Stack>
        </form>
      </Container>
    </MainContent>
  );
};

export default AddFunction;
