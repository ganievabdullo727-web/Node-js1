import { revalidatePath } from "next/cache";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const API = "https://to-dos-api.softclub.tj/api/todos";

async function getData() {
  let res = await fetch(API, {
    method: "GET",
    cache: "force-cache",
  });
  return res.json();
}

async function deleteTodo(formData:FormData) {
  "use server"
   const id = formData.get("id");
   await fetch(`${API}/${id}`, {
    method: "DELETE",
})
revalidatePath("/");
}

async function addTodo(formData:FormData) {
  "use server"
  const body = new FormData();
  for (const key of ["name", "description", "userId", "images"]) {
    body.append(key, formData.get(key)!);
  }
  const res = await fetch(API, { method: "POST", body });
  if (!res.ok) throw new Error(`Add: ${res.status}`);
  revalidatePath("/");
}

async function editTodo(formData:FormData) {
  "use server"
  const id = formData.get("id");
  const res = await fetch(`${API}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: formData.get("name"),
      description: formData.get("description"),
      userId: Number(formData.get("userId")),
      priority: formData.get("priority") || null,
      dueDate: formData.get("dueDate") || null,
    }),
  });
  if (!res.ok) throw new Error(`Edit: ${res.status}`);
  revalidatePath("/");
}

const Home = async () => {
  const data = await getData();
  const res = await fetch("https://to-dos-api.softclub.tj/api/users?pageSize=100");
  const users = res.ok ? (await res.json()).data : [];

  const owner = (
    <select name="userId" defaultValue="" aria-label="Owner" required className="h-9 rounded-md border bg-background px-2">
      <option value="" disabled>Select owner</option>
      {users.map((user:any)=><option key={user.id} value={user.id}>{user.name}</option>)}
    </select>
  );

  return (
    <main className="mx-auto max-w-4xl p-4 font-[system-ui]">
      <h1 className="mb-4 text-2xl font-semibold">Todos</h1>
      <div className="max-h-[70vh] overflow-auto rounded-lg border bg-background">
        <table className="w-full min-w-[600px] text-sm">
          <TableHeader className="sticky top-0 z-10 bg-background shadow-sm">
            <TableRow><TableHead>Task</TableHead><TableHead>Images</TableHead><TableHead>Actions</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell colSpan={3} className="bg-muted/40">
                <form action={addTodo} className="flex flex-wrap gap-2">
                  <Input name="name" placeholder="Name" aria-label="Name" required className="w-32" />
                  <Input name="description" placeholder="Description" aria-label="Description" required className="w-40" />
                  {owner}
                  <Input name="images" type="file" accept="image/*" aria-label="Image" required className="w-40" />
                  <Button type="submit" disabled={!users.length}>Add</Button>
                </form>
              </TableCell>
            </TableRow>

            {data.data.map((e:any)=>(
              <TableRow key={e.id}>
                <TableCell className="whitespace-normal align-top">
                  <b>{e.name}</b><p className="text-muted-foreground">{e.description}</p>
                </TableCell>
                <TableCell className="w-52 align-top">
                  <div tabIndex={0} role="region" aria-label={`Images: ${e.name}`} className="flex w-48 snap-x snap-mandatory overflow-x-auto rounded-md bg-muted">
                    {e.images.map((img:any)=>(
                      <img key={img.id} src={img.url} alt={e.name} className="h-32 w-48 shrink-0 snap-start snap-always object-contain" />
                    ))}
                  </div>
                </TableCell>
                <TableCell className="align-top">
                  <div className="flex items-start gap-2">
                    <details>
                      <summary className={buttonVariants({ variant: "outline", size: "sm" })}>Edit</summary>
                      <form action={editTodo} className="mt-2 grid w-36 gap-2">
                        <input type="hidden" name="id" value={e.id} />
                        <input type="hidden" name="priority" value={e.priority ?? ""} />
                        <input type="hidden" name="dueDate" value={e.dueDate ?? ""} />
                        {e.userId ? <input type="hidden" name="userId" value={e.userId} /> : owner}
                        <Input name="name" aria-label="Name" defaultValue={e.name} required />
                        <Input name="description" aria-label="Description" defaultValue={e.description ?? ""} required />
                        <Button type="submit" size="sm">Save</Button>
                      </form>
                    </details>
                    <form action={deleteTodo}>
                      <input type="hidden" name="id" value={e.id} />
                      <Button type="submit" variant="destructive" size="sm">Delete</Button>
                    </form>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </table>
      </div>
    </main>
  );
};

export default Home;