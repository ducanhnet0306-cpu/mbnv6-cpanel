export const formatInputKeyword = ({keyword}) => {
    if (keyword.length == 0){
        console.log("keyword if: ",keyword);
        console.log(keyword);
        return "";
    }
    keyword = keyword.trim();
    keyword = keyword.toLowerCase();
    console.log("keyword else: ",keyword);
    return keyword;
}
