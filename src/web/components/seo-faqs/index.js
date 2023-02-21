import DeleteIcon from '@mui/icons-material/Delete';
import { Stack } from '@mui/material';
import { CollapseList, CustomButton, Textarea } from 'components/common';
import EditorWrapper from 'components/common/editor';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { seoFAQAction } from 'redux/actions';

const SeoFAQ = ({ data, index, onDelete: onDeleteProp, onChange }) => {
  const dispatch = useDispatch();

  const [disableSubmit, setDisableSubmit] = useState(true);

  const onDelete = () => {
    if (data.id > 0) {
      dispatch(seoFAQAction.deleteSeoFAQ.request({ id: data.id }));
    } else {
      onDeleteProp(index);
    }
  };

  const onSave = () => {
    setDisableSubmit(true);
    const body = { ...data, sort: index + 1 };
    if (body.id > 0) {
      dispatch(seoFAQAction.editSeoFAQ.request(body));
    } else {
      dispatch(seoFAQAction.addSeoFAQ.request(body));
    }
  };

  const extras = <DeleteIcon onClick={onDelete} color="error" />;

  const onDataChange = (key, value) => {
    onChange(index, { ...data, [key]: value });
    setDisableSubmit(false);
  };

  return (
    <CollapseList title={data.question} extras={extras}>
      <Stack spacing={2} sx={{ padding: '15px 10px' }}>
        <Textarea
          label="Câu hỏi"
          minRows={3}
          variant="outlined"
          width={'100%'}
          sx={{ background: 'white' }}
          value={data.question}
          onChange={e => onDataChange('question', e.target.value)}
        />

        <EditorWrapper
          label="Câu trả lời"
          id={'editor' + (data.id || '_index_' + index)}
          value={data.answer}
          onChange={v => onDataChange('answer', v)}
        />

        <CustomButton content="Lưu" onClick={onSave} disabled={disableSubmit} />
      </Stack>
    </CollapseList>
  );
};

export default SeoFAQ;
