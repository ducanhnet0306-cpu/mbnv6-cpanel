import { InputVAT } from './input';

export const fieldsProduct = {
  //Mã
  code: 'code',
  //Tên
  name: 'name',
  //Số lượng
  quantity: 'quantity',
  //Đơn giá
  unit_price: 'unit_price',
  //Đơn vị tính
  unit_name: 'unit_name'
};

export const inputProduct = {
  [fieldsProduct.code]: {
    label: '',
    field: fieldsProduct.code,
    is_disable: false,
    required: false,
    max_length: 150
  },
  [fieldsProduct.name]: {
    label: '',
    field: fieldsProduct.name,
    is_disable: false,
    required: false,
    max_length: 2000
  },
  [fieldsProduct.unit_name]: {
    label: '',
    field: fieldsProduct.unit_name,
    is_disable: false,
    required: false,
    max_length: 150
  },
  [fieldsProduct.quantity]: {
    label: '',
    field: fieldsProduct.quantity,
    is_disable: false,
    required: false,
    type: 'number',
    max_length: 12
  },
  [fieldsProduct.unit_price]: {
    label: '',
    field: fieldsProduct.unit_price,
    is_disable: false,
    required: false,
    type: 'number',
    isMoney: true,
    max_length: 150
  }
};

export const InputFieldProduct = ({
  fieldName,
  index,
  control,
  onChangeInput,
  isDisableAll
}) => {
  let itemInput = inputProduct[fieldName];
  if (isDisableAll) {
    itemInput = {
      ...itemInput,
      is_disable: true
    };
  }
  return (
    <InputVAT
      item={itemInput}
      onChangeInput={onChangeInput}
      control={control}
      labelInput=""
      key={itemInput.field}
      fieldPath={`products.${index}.${fieldName}`}
    />
  );
};
