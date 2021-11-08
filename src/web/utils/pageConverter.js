export const pageConverter = (offset, limit) => {
    const precision = 100000;
    let page = (offset + limit)/limit;
    page = Math.round(page * precision)/precision;
    return page;
}

export const pageCounter = (total, limit) => {
    let pageCount = total/limit;
    if (total % limit != 0) pageCount = Math.floor(pageCount +1);
    return pageCount;
}
