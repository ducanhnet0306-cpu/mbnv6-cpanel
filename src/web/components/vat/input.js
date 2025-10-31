import { TextField } from '@mui/material';
import { Controller } from 'react-hook-form';

export const InputVAT = ({
  item,
  onChangeInput,
  control,
  labelInput,
  fieldPath = ''
}) => {
  return (
    <Controller
      name={fieldPath ? fieldPath : item.field}
      rules={{
        required: item?.required ? `${item.label} là bắt buộc` : false,
        maxLength: item?.max_length
          ? {
              value: item.max_length,
              message: `${item.label} không được vượt quá ${item.max_length} ký tự`
            }
          : undefined,
        pattern:
          item.field === 'cccd'
            ? {
                value: /^\d{9}$|^\d{12}$/,
                message: 'CCCD không hợp lệ'
              }
            : item?.field === 'email'
            ? {
                value:
                  /^([a-zA-Z0-9_\-\.]+)@([a-zA-Z0-9_\-\.]+)\.([a-zA-Z]{2,5})$/,
                message: 'Địa chỉ email không hợp lệ'
              }
            : undefined,
        shouldUnregister: false
      }}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <TextField
          {...field}
          disabled={item?.is_disable || false}
          InputProps={{
            readOnly: item?.is_disable || false
          }}
          inputProps={{
            maxLength: item?.max_length || undefined
          }}
          onChange={e => {
            if (onChangeInput) {
              if (fieldPath) {
                onChangeInput(e, { ...item, field: fieldPath });
              } else {
                onChangeInput(e, item);
              }
            }
          }}
          value={field.value || ''}
          onBlur={field.onBlur}
          error={!!error}
          helperText={error?.message}
          label={labelInput}
          size="small"
          autoComplete="off"
          sx={{
            background: 'white',
            '& .MuiInputBase-root': {
              backgroundColor: item?.is_disable ? '#F4F3F6' : 'transparent',
              '&.Mui-error': {
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#d32f2f',
                  borderWidth: '2px'
                }
              }
            },
            '& .MuiInputBase-input': {
              backgroundColor: item?.is_disable ? '#F4F3F6' : 'transparent'
            },
            '& .MuiInputBase-root.Mui-error.Mui-focused': {
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: '#d32f2f'
              }
            },
            '& .MuiInputLabel-root.Mui-required': {
              '& .MuiInputLabel-asterisk': {
                color: '#d32f2f'
              }
            },
            width: fieldPath ? '100%' : 'auto'
          }}
        />
      )}
    />
  );
};
