export const session = () => sessionStorage.getItem("keepsake.access") || "";
export async function api(path, method = "GET", body, extra = {}) {
  const response = await fetch("/api/v1" + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(session() ? {
        Authorization: "Bearer " + session()
      } : {}),
      ...extra
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const data = await response.json();
  if (!response.ok) throw Object.assign(new Error(data.error?.message || "Request failed."), {
    status: response.status
  });
  return data.data;
}
export const message = e => e instanceof Error ? e.message : String(e);
export async function all(path) {
  let page = 1,
    items = [],
    result;
  do {
    result = await api(path + (path.includes("?") ? "&" : "?") + "limit=100&page=" + page++);
    items.push(...result.items);
  } while (page <= result.totalPages);
  return items;
}
export function delivery(url, width = 960) {
  return url?.includes("res.cloudinary.com/") ? url.replace("/image/upload/", "/image/upload/f_auto,q_auto,w_" + width + ",c_limit/") : url;
}
