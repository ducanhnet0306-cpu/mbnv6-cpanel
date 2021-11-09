export const pageConverter = (offset, limit) => {
  return (offset + limit) / limit;
}

export const pageCounter = (total, limit) => {
  let x = total % limit;
  return (total - x) / limit + (x !== 0 ? 1 : 0);
}