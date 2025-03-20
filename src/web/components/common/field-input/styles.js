import styled from 'styled-components';

export const LabelWrapper = styled.span`
  padding-right: 5px;
  color: #000000;
  font-family: 'Roboto', 'Helvetica', 'Arial', sans-serif;
  font-weight: 700;
`;

export const FieldInputWrapper = styled.div`
  display: ${props => (props.flex ? 'flex' : 'block')};
`;
