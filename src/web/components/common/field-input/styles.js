import styled from 'styled-components';

export const LabelWrapper = styled.span`
  padding-right: 5px;
  color: rgba(0, 0, 0, 0.6);
  font-family: 'Roboto', 'Helvetica', 'Arial', sans-serif;
`;

export const FieldInputWrapper = styled.div`
  display: ${props => (props.flex ? 'flex' : 'block')};
`;
