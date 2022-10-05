import * as yup from 'yup';
import { useEffect } from 'react';
import { Container, Divider, Stack, TextField } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { parse, stringify } from 'query-string';
import { BreadCrumb, Page } from 'components/layout/common';
import { resources } from 'resources';
import { wordBlackListAction } from 'redux/actions';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';
import { CustomButton } from 'components/common';

const defaultSxColor = { backgroundColor: '#fff' };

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
  useEffect(() => {
    // Access edit page from category list page.
    if (!isAdding) {
      if (result?.id !== id && addBlackListWord.id === undefined)
        getBlackListWordById({ id });

      reset({ ...result });
    }
  }, [result]);

  useEffect(() => {
    const { content, type } = addBlackListWord.message;
    if (type && id === undefined) toast(content, { type });
    if (isAdding && type === 'success') {
      reset({ name: '' });
    }
  }, [addBlackListWord.message.type]);

  useEffect(() => {
    const { content, type } = editBlackListWord.message;
    if (type) toast(content, { type });
  }, [editBlackListWord.message.type]);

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
    <>
      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[
              isAdding ? { label: 'Thêm mới' } : { label: 'Chỉnh sửa' }
            ]}
          />
        }
      >
        <Container maxWidth="sm">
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
                      size="small"
                      value={field.value || ''}
                      sx={defaultSxColor}
                      inputProps={{ maxLength: 100 }}
                      error={!!errors.name}
                      helperText={errors.name ? errors.name?.message : ''}
                      inputRef={field.ref}
                    />
                  )}
                />
              </>
              <Stack direction={'row'} justifyContent="space-between">
                <CustomButton
                  content="Quay lại"
                  theme="buttonBackSm"
                  onClick={() => {
                    router.push(`/word-black-list`);
                  }}
                />
                <CustomButton
                  content={isAdding ? 'Thêm mới' : 'Cập nhật'}
                  type="submit"
                  theme={isAdding ? 'buttonCreateSm' : 'buttonUpdateSm'}
                  disabled={!isDirty || isSubmitting}
                />
              </Stack>
            </Stack>
          </form>
        </Container>
      </Page>
    </>
  );
};

export default ModifyBlackListWord;
