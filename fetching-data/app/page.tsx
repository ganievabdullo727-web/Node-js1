import { revalidatePath } from "next/cache";

const API = "https://6a800eddec7a640e63ab8c2c.mockapi.io/js2_2";

async function getUsers() {
  const res = await fetch(API, {
    method: "GET",
    cache: "force-cache",
  });

  return await res.json();
}

async function deleteUser(formData: FormData) {
  "use server";

  const id = formData.get("id");

  await fetch(`${API}/${id}`, {
    method: "DELETE",
  });

  revalidatePath("/");
}

async function addUser(formData: FormData) {
  "use server";

  await fetch(API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: formData.get("name"),
      age: Number(formData.get("age")),
    }),
  });

  revalidatePath("/");
}

async function editUser(formData: FormData) {
  "use server";

  const id = formData.get("id");

  await fetch(`${API}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: formData.get("name"),
      age: Number(formData.get("age")),
    }),
  });

  revalidatePath("/");
}

export default async function Page() {
  const users = await getUsers();

  return (
    <div className="min-h-screen bg-gray-100 p-10 text-gray-900">
      <h1 className="text-3xl font-bold mb-6">Users</h1>

     <form action={addUser} className="flex gap-3 mb-6">
  <input
    name="name"
    placeholder="Name"
    required
    className="border rounded-lg p-3 bg-white"
  />

  <input
    name="age"
    type="number"
    placeholder="Age"
    required
    className="border rounded-lg p-3 bg-white"
  />

  <button className="bg-black text-white px-6 rounded-lg cursor-pointer">
    Add User
  </button>
</form>

      <table className="w-full bg-white rounded-xl overflow-hidden shadow-sm text-left">
        <thead className="bg-gray-200">
          <tr>
            <th className="p-4">ID</th>
            <th className="p-4">Name</th>
            <th className="p-4">Age</th>
            <th className="p-4">Actions</th>
          </tr>
        </thead>

        <tbody>
          {users.map((user: any) => (
            <tr key={user.id} className="border-b border-gray-100">
              <td className="p-4">{user.id}</td>
              <td className="p-4">{user.name}</td>
              <td className="p-4">{user.age}</td>

              <td className="p-4">
                <div className="flex gap-3">
                  <form action={deleteUser}>
                    <input type="hidden" name="id" value={user.id} />

                    <button className="bg-red-50 text-red-600 px-4 py-2 rounded-lg cursor-pointer">
                      Delete
                    </button>
                  </form>

                  <details>
                    <summary className="bg-blue-50 text-blue-600 px-4 py-2 rounded-lg cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                      Edit
                    </summary>
                    <form action={editUser}>
                      <input type="hidden" name="id" value={user.id} />

                      <input name="name" defaultValue={user.name} />

                      <input name="age" type="number" defaultValue={user.age} />

                      <button>Save</button>
                    </form>
                  </details>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
