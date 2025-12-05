function objectToQueryString(obj) {
  const params = new URLSearchParams();
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      params.append(key, obj[key]);
    }
  }
  return params.toString();
}

function handleResponse(response, itemKey) {
  if (response.status === 200) {
    const paginationData = {
      totalItems: response.data?.page?.totalElements,
      totalPages: response.data?.page?.totalPages,
      pageSize: response.data?.page?.size,
      pageNumber: response.data?.page?.number
    };

    const listDataKey = Object.keys(response.data._embedded)[0];
    const listData = response.data._embedded[listDataKey];
    listData.forEach((item) => {
      item.id = item[itemKey];
    });
    response.data = {
      data: listData || [],
      meta: {
        ...paginationData
      }
    };
  }
}

const DataLoaderConfig = {
  AUTOCOMPLETE: {
    LIST: ({ getEnvironmentValue }) => {
      return {
        type: 'RESTAPI',
        method: 'GET',
        url: '',
        handleUrl: (url, input) => {
          return `/api/v1/knownHostKeys?${objectToQueryString(input)}`;
        },
        handleOutput: (responseData) => {
          handleResponse(responseData, 'knownHostKey');
          // responseData.data._embedded.knownHostKeys.forEach((khk) => {
          //   khk.id = khk.knownHostKey;
          // });
        }
      };
    }
  }
};

export default DataLoaderConfig;
