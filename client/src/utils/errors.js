export async function getErrorMessage(err) {
  if (!err.response)
    return "Network error. Check your connection and try again.";
  const data = err.response.data;
  if (data instanceof Blob) {
    try {
      return JSON.parse(await data.text()).error || "Something went wrong";
    } catch {
      return "Something went wrong";
    }
  }
  return data?.error || "Something went wrong";
}
