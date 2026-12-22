export const API = "https://dozca22-api.dozca222.workers.dev";
export async function api(user, path, data) {
  const r = await fetch(API + path, {
    method: data ? "POST" : "GET",
    headers: { Authorization: "Bearer " + await user.getIdToken(), "Content-Type": "application/json" },
    body: data && JSON.stringify(data)
  });
  const hasil = await r.json();
  if (!r.ok) throw new Error(hasil.pesan || "Gagal");
  return hasil;
}
