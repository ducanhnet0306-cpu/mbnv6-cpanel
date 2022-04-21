import * as yup from 'yup';
import { useEffect } from 'react';
import { Button, Container, Divider, Stack, TextField } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { MainContent } from 'components/layout/common';
import { resources } from 'resources';
import { wordBlackListAction } from 'redux/actions';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';

const schema = yup
  .object()
  .shape({
    name: yup.string().required(resources.wordBlackList.nameIsRequired)
  })
  .required();

const ModifyBlackListWord = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const {
    addBlackListWord,
    editBlackListWord,
    getBlackListWordById: { result }
  } = useSelector(state => state.wordBlackList);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onBlur',
    defaultValues: {
      name: ''
    }
  });

  const { id } = parse(location.hash, { parseNumbers: true });

  // Check the action is adding or editing.
  let isAdding = true;

  if (id !== undefined || addBlackListWord.id !== undefined) isAdding = false;

  // Effects.
  useEffect(() => {}, []);

  useEffect(() => {
    // Access edit page from category list page.
    if (!isAdding) {
      if (result?.id !== id && addBlackListWord.id === undefined)
        getBlackListWordById({ id });

      reset({ ...result });
    }
  }, [result]);

  useEffect(() => {
    if (addBlackListWord.message.type && id === undefined)
      toast(addBlackListWord.message.content);
  }, [addBlackListWord.message.type]);

  useEffect(() => {
    if (editBlackListWord.message.type)
      toast(editBlackListWord.message.content);
  }, [editBlackListWord.message.type]);

  useEffect(() => {
    // Redirect to the edit page after successfully adding a new category.
    console.log('addId', addBlackListWord);
    if (addBlackListWord.id !== undefined && id === undefined) {
      getBlackListWordById({ id: addBlackListWord.id });
    }
  }, [addBlackListWord.id]);

  // Functions.
  const getBlackListWordById = ({ id }) => {
    router.push(
      {
        pathname: '/word-black-list/edit',
        hash: stringify({ id })
      },
      undefined,
      { shallow: true }
    );

    dispatch(wordBlackListAction.getBlackListWordById.request({ id }));
  };

  const onSubmit = (data, e) => {
    e.preventDefault();

    if (isAdding) {
      dispatch(wordBlackListAction.addBlackListWord.request({ ...data }));
    } else {
      dispatch(
        wordBlackListAction.editBlackListWord.request({
          id: result.id,
          ...data
        })
      );
    }
  };

  // Render.
  return (
    <MainContent>
      <Container maxWidth="sm">
        {isAdding ? <h1>Thêm từ khóa cấm</h1> : <h1>Chỉnh sửa từ khóa cấm</h1>}

        <br />

        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={2} divider={<Divider flexItem />}>
            <>
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    id={field.name}
                    label="Từ khóa cấm"
                    value={field.value || ''}
                    inputProps={{ maxLength: 100 }}
                    error={!!errors.name}
                    helperText={errors.name ? errors.name?.message : ''}
                    inputRef={field.ref}
                  />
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
              {isAdding ? <>Thêm mới</> : <>Chỉnh sửa</>}
            </Button>

            <Button
              style={{ height: '3.5rem' }}
              variant="contained"
              onClick={() => {
                router.push(`/word-black-list`);
                dispatch(
                  wordBlackListAction.getWordBlackList.request({
                    name: '',
                    offset: 0
                  })
                );
              }}
            >
              Quay Lại
            </Button>
          </Stack>
        </form>
      </Container>
    </MainContent>
  );
};

export default ModifyBlackListWord;
