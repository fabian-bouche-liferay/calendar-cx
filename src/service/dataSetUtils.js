const loadDatasetMetadata = (datasetERC) => {
  return window.Liferay.Util.fetch(
    `/o/data-set-admin/data-sets/by-external-reference-code/${datasetERC}`,
    { headers: { Accept: "application/json" } }
  )
    .then((r) => r.json())
    .then((json) => {
      const base = `${window.location.origin}/o${json.restApplication}${json.restEndpoint}`;
      return window.Liferay.Util.fetch(
        `/o/data-set-admin/data-sets/${json.id}/dataSetToDataSetTableSections?fields=fieldName%2Clabel%2Ctype%2Crenderer`,
        { headers: { Accept: "application/json" } }
      )
        .then((r) => r.json())
        .then((fieldsJson) => {
          const newFields = fieldsJson.items.map((el) => ({
            label: el.label,
            name: el.fieldName,
            type: el.type,
            renderer: el.renderer,
            isDisplayableObject: true,
          }));
          return { base, fields: newFields };
        });
    })
    .catch((err) => {
      console.error("Failed to load dataset metadata:", err);
      return Promise.reject(err);
    });
};

/**
 * fields attendu: [{ name: <champ source>, mapping: <clé cible> }, ...]
 * Retourne un tableau d'objets: { [mapping]: value, ... }
 */
const fetchDatasetItems = (url, apiBaseUrl, fields) => {
  if (!url.startsWith(apiBaseUrl)) {
    return Promise.resolve([]);
  }

  // On ne demande à l’API que les champs source uniques
  const requestedFieldNames = Array.from(
    new Set((fields || []).map((f) => f?.name).filter(Boolean))
  );

  const fullUrl = new URL(url, window.location.origin);
  if (requestedFieldNames.length > 0) {
    fullUrl.searchParams.set("fields", requestedFieldNames.join(","));
  }

  const all = [];
  let page = 1;
  let hasMore = true;

  const fetchNextPage = () => {
    fullUrl.searchParams.set("page", page);
    fullUrl.searchParams.set("pageSize", 100);

    return window.Liferay.Util.fetch(fullUrl.toString(), {
      headers: {
        Accept: "application/json",
        "X-Skip-Fetch-Event": "true",
      },
    })
      .then((response) => response.json())
      .then((data) => {
        const items = Array.isArray(data.items) ? data.items : [];

        // 🔁 Remapping: du champ source `name` → clé cible `mapping`
        const mappedItems = items.map((item) => {
          const out = {};
          fields.forEach(({ name, mapping }) => {
            // Supporte le cas où plusieurs mappings lisent le même champ source
            out[mapping] = item?.[name] ?? null;
          });
          return out;
        });

        all.push(...mappedItems);

        const currentPage = data.page || page;
        const totalPages = data.lastPage || 1;
        hasMore = currentPage < totalPages;
        page++;

        return hasMore ? fetchNextPage() : all;
      });
  };

  return fetchNextPage().catch((err) => {
    console.error("Failed to fetch dataset:", err);
    return Promise.reject(err);
  });
};

export { loadDatasetMetadata, fetchDatasetItems };
