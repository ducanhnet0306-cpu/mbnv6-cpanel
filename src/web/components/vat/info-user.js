import { Stack } from '@mui/material';
import { CustomButton } from 'components/common';
import RenderInfoInputs from 'pages/vat-invoice-request/detail/input';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { onlyNumeric } from 'utils';

const inputVat = [
  {
    label: 'Mã số thuế',
    field: 'tax_code',
    is_disable: false,
    required: true,
    max_length: 20
  },
  {
    label: 'Tên công ty',
    field: 'company',
    is_disable: false,
    required: false,
    max_length: 255
  },
  {
    label: 'Địa chỉ công ty',
    field: 'address',
    is_disable: false,
    required: false,
    max_length: 500
  },
  {
    label: 'Tên người mua hàng',
    field: 'buyer',
    is_disable: false,
    required: false,
    width: '50%',
    max_length: 150
  },
  {
    label: 'CCCD',
    field: 'cccd',
    is_disable: false,
    required: false,
    width: '50%',
    type: 'number',
    max_length: 12
  },
  {
    label: 'Email nhận hóa đơn',
    field: 'email',
    is_disable: false,
    required: false,
    width: '50%',
    max_length: 150
  },
  {
    label: 'Mã số ĐVQHNS',
    field: 'business_registration',
    is_disable: false,
    required: false,
    width: '50%',
    max_length: 7
  },

  {
    label: 'Nội dung xuất hóa đơn',
    field: 'invoice_purpose',
    is_disable: false,
    required: false,
    type: 'textarea',
    max_length: 500
  }
];

const defaultValues = {
  tax_code: '',
  company: '',
  address: '',
  email: '',
  business_registration: '',
  buyer: '',
  cccd: '',
  invoice_purpose: ''
};

const InfoVatUser = ({ data, handleUpdate, nonAction = false, form = '' }) => {
  const {
    setValue,
    getValues,
    watch,
    reset,
    control,
    handleSubmit,
    trigger,
    formState: { isSubmitting }
  } = useForm({
    mode: 'onSubmit',
    defaultValues
  });

  const onSubmit = async values => {
    await handleUpdate(values);
  };

  useEffect(() => {
    if (Object.keys(data || {}).length > 0) {
      reset({ ...data });
    }
  }, [data]);

  const onChangeInput = (e, item) => {
    const value = e.target.value;
    if (item?.type === 'number') {
      const cleanValue = value.trim().replace(/\,/g, '');
      if (cleanValue === '' || onlyNumeric.test(cleanValue)) {
        setValue(item.field, cleanValue);
      }
    } else {
      setValue(item.field, value);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} id={form ? form : 'vat-info'}>
      <RenderInfoInputs
        title=""
        inputs={inputVat}
        key="info-vat"
        control={control}
        onChangeInput={onChangeInput}
        onlyInput={true}
      />
      {!nonAction && (
        <Stack sx={{ padding: '0 16px 16px 16px' }}>
          <CustomButton
            content="Cập nhật"
            type="submit"
            form="vat-info"
            sx={{ width: 115 }}
            disabled={isSubmitting}
          />
        </Stack>
      )}
    </form>
  );
};

export default InfoVatUser;
