import React from 'react';
import { Controller } from 'react-hook-form';
import { Stack, Typography, TextField } from '@mui/material';
import { DatePicker } from '@mui/lab';
import { defaultDateFormat, formatMoneyExactlyComma } from 'utils';
import { CustomButton, Textarea } from 'components/common';
import { Box } from 'components/layout/common';

const cssBoxWrapper = `
  background: none;
  border-radius: 0;
  box-shadow:none;
  margin-bottom: 0px !important;
`;

const RenderInfoInputs = ({
  title,
  inputs,
  isExport = false,
  id,
  control,
  onChangeInput,
  setIsOpenSendMail,
  hadExport,
  getStatusInfoInvoice,
  isDisableAll = false,
  onlyInput = false
}) => {
  return (
    <Box
      key={id}
      fullWidth
      align="left"
      sx={{ padding: '24px' }}
      cssBox={onlyInput ? cssBoxWrapper : ''}
    >
      <Stack gap={2}>
        {onlyInput ? null : (
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Stack direction="row" gap={1}>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                {title}
              </Typography>

              {isExport && (
                <Typography
                  sx={{
                    backgroundColor: '#ECF6FE',
                    color: '#0B74E5',
                    padding: '4px 8px',
                    borderRadius: '16px'
                  }}
                  align="center"
                >
                  {getStatusInfoInvoice}
                </Typography>
              )}
            </Stack>

            {isExport && (
              <CustomButton
                content="Gửi email"
                size="small"
                onClick={() => setIsOpenSendMail(true)}
                disabled={!hadExport}
                sx={{
                  backgroundColor: 'rgba(0, 0, 0, 0.05)',
                  color: '#212325',
                  fontWeight: '700',
                  fontSize: '15px',
                  '&:hover': {
                    backgroundColor: 'rgba(0, 0, 0, 0.05)',
                    boxShadow: 'none'
                  },
                  '&.Mui-disabled': {
                    opacity: 0.9,
                    backgroundColor: 'rgba(0, 0, 0, 0.05)',
                    cursor: 'not-allowed'
                  }
                }}
              />
            )}
          </Stack>
        )}

        <Stack gap={2} direction="row" flexWrap="wrap" width="100%">
          {inputs.map((item, index) => {
            if (isDisableAll) {
              item = {
                ...item,
                is_disable: true
              };
            }
            const labelInput = onlyInput ? (
              <Typography variant="subtitle1" gutterBottom>
                {item.label}
                {item?.required && <span style={{ color: 'red' }}>*</span>}
              </Typography>
            ) : (
              ''
            );
            return (
              <Stack
                key={index}
                direction="column"
                gap="4px"
                width={item?.width ? `calc(${item?.width} - 8px)` : `100%`}
              >
                {onlyInput ? null : (
                  <Typography
                    variant="subtitle1"
                    gutterBottom
                    sx={{ fontWeight: 'bold' }}
                  >
                    {item.label}{' '}
                    {item?.required && <span style={{ color: 'red' }}>*</span>}
                  </Typography>
                )}

                {/* Textarea */}
                {item?.type === 'textarea' ? (
                  <Controller
                    name={item.field}
                    control={control}
                    render={({ field }) => (
                      <Textarea
                        {...field}
                        disabled={item?.is_disable || false}
                        key={item.field}
                        label={labelInput}
                        variant="outlined"
                        width="100%"
                        sx={{ background: 'white' }}
                        onBlur={field.onBlur}
                      />
                    )}
                  />
                ) : item?.isDate ? (
                  // Date Picker
                  <Controller
                    control={control}
                    name={item.field}
                    render={({
                      field: { onChange, value },
                      fieldState: { error }
                    }) => (
                      <DatePicker
                        label={labelInput}
                        value={value || null}
                        onChange={date => {
                          onChange(date || null);
                        }}
                        inputFormat={defaultDateFormat}
                        renderInput={params => (
                          <TextField
                            {...params}
                            size="small"
                            disabled={item?.is_disable || false}
                            error={!!error}
                            helperText={error?.message}
                            onFocus={e =>
                              e.target.focus({ preventScroll: true })
                            }
                            sx={{ background: 'white' }}
                          />
                        )}
                      />
                    )}
                  />
                ) : (
                  // Normal TextField
                  <Controller
                    name={item.field}
                    rules={{
                      required: item?.required
                        ? `${item.label} là bắt buộc`
                        : false,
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
                          if (onChangeInput) onChangeInput(e, item);
                        }}
                        value={
                          item?.isMoney
                            ? formatMoneyExactlyComma(field.value)
                            : field.value || ''
                        }
                        onBlur={field.onBlur}
                        error={!!error}
                        helperText={error?.message}
                        label={labelInput}
                        size="small"
                        autoComplete="off"
                        sx={{
                          background: 'white',
                          '& .MuiInputBase-root': {
                            backgroundColor: item?.is_disable
                              ? '#F4F3F6'
                              : 'transparent',
                            '&.Mui-error': {
                              '& .MuiOutlinedInput-notchedOutline': {
                                borderColor: '#d32f2f',
                                borderWidth: '2px'
                              }
                            }
                          },
                          '& .MuiInputBase-input': {
                            backgroundColor: item?.is_disable
                              ? '#F4F3F6'
                              : 'transparent'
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
                          }
                        }}
                      />
                    )}
                  />
                )}
              </Stack>
            );
          })}
        </Stack>
      </Stack>
    </Box>
  );
};

export default RenderInfoInputs;
