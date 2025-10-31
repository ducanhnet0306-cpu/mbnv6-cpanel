import React from 'react';
import { Controller } from 'react-hook-form';
import { Stack, Typography, TextField } from '@mui/material';
import { DatePicker } from '@mui/lab';
import { defaultDateFormat } from 'utils';
import { Textarea } from 'components/common';
import { Box } from 'components/layout/common';
import { InputVAT } from 'components/vat/input';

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

  getStatusInfoInvoice,
  isDisableAll = false,
  onlyInput = false,
  renderTransaction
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
                        inputProps={{
                          maxLength: item?.max_length || undefined
                        }}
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
                        disabled={isDisableAll || item?.is_disable || false}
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
                            disabled={isDisableAll || item?.is_disable || false}
                            error={!!error}
                            helperText={error?.message}
                            onFocus={e =>
                              e.target.focus({ preventScroll: true })
                            }
                            sx={{ background: ' #F4F3F6' }}
                          />
                        )}
                      />
                    )}
                  />
                ) : (
                  // Normal TextField
                  <InputVAT
                    item={item}
                    onChangeInput={onChangeInput}
                    control={control}
                    labelInput={labelInput}
                  />
                )}
              </Stack>
            );
          })}
        </Stack>
      </Stack>

      {renderTransaction && renderTransaction()}
    </Box>
  );
};

export default RenderInfoInputs;
