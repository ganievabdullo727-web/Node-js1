import { revalidatePath } from "next/cache";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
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
  body.append("name", String(formData.get("name")));
  body.append("description", String(formData.get("description")));
  body.append("userId", String(formData.get("userId")));
  body.append("images", formData.get("images") as File);

  const res = await fetch(API, {
    method: "POST",
    body: body,
  });
  if (!res.ok) throw new Error(`Add: ${res.status}`);
  revalidatePath("/");
}

async function editTodo(formData:FormData) {
  "use server"
  const id = formData.get("id");
  const body = {
    name: formData.get("name"),
    description: formData.get("description"),
    userId: Number(formData.get("userId")),
    priority: formData.get("priority") || null,
    dueDate: formData.get("dueDate") || null,
  };

  const res = await fetch(`${API}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Edit: ${res.status}`);
  revalidatePath("/");
}

const Home = async () => {
  const data = await getData();
  const res = await fetch("https://to-dos-api.softclub.tj/api/users?pageSize=100", {
    cache: "force-cache",
  });
  const users = res.ok ? (await res.json()).data : [];

  const owner = (
    <select name="userId" defaultValue="" aria-label="Owner" required className="h-9 w-full rounded-md border bg-background px-2 text-sm">
      <option value="" disabled>Select owner</option>
      {users.map((user:any)=><option key={user.id} value={user.id}>{user.name}</option>)}
    </select>
  );

  return (
    <main className="mx-auto w-full max-w-3xl px-3 py-4 font-[system-ui] sm:px-4">
      <header className="mb-3 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Todos</h1>
        <Dialog>
          <DialogTrigger className={buttonVariants({ size: "sm" })}>Add task</DialogTrigger>
          <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>Add task</DialogTitle>
              <DialogDescription>Enter the task details and choose an image.</DialogDescription>
            </DialogHeader>
            <form action={addTodo} className="grid gap-3">
              <Input name="name" placeholder="Name" aria-label="Name" maxLength={100} required />
              <Input name="description" placeholder="Description" aria-label="Description" maxLength={1000} required />
              {owner}
              <Input name="images" type="file" accept="image/*" aria-label="Image" required />
              <Button type="submit" disabled={!users.length}>Add</Button>
            </form>
          </DialogContent>
        </Dialog>
      </header>

      <div className="max-h-[calc(100dvh_-_5rem)] overflow-auto rounded-lg border bg-background">
        <table className="w-full min-w-[450px] text-sm">
          <TableHeader className="sticky top-0 z-10 bg-background shadow-sm">
            <TableRow><TableHead>Task</TableHead><TableHead>Images</TableHead><TableHead>Actions</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {data.data.map((e:any)=>(
              <TableRow key={e.id}>
                <TableCell className="whitespace-normal align-top">
                  <b>{e.name}</b><p className="text-muted-foreground">{e.description}</p>
                </TableCell>
                <TableCell className="w-40 align-top sm:w-52">
                  <div tabIndex={0} role="region" aria-label={`Images: ${e.name}`} className="flex w-36 snap-x snap-mandatory overflow-x-auto rounded-md bg-muted sm:w-48">
                    {e.images.map((img:any)=>(
                      <img key={img.id} src={img.url} alt={e.name} className="h-24 w-full shrink-0 snap-start snap-always object-contain sm:h-32" />
                    ))}
                  </div>
                </TableCell>
                <TableCell className="w-36 align-top">
                  <div className="flex items-center gap-2">
                    <Dialog>
                      <DialogTrigger className={buttonVariants({ variant: "outline", size: "sm" })}>Edit</DialogTrigger>
                      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-sm">
                        <DialogHeader>
                          <DialogTitle>Edit task</DialogTitle>
                          <DialogDescription>Update the task name and description.</DialogDescription>
                        </DialogHeader>
                        <form action={editTodo} className="grid gap-3">
                          <input type="hidden" name="id" value={e.id} />
                          <input type="hidden" name="priority" value={e.priority ?? ""} />
                          <input type="hidden" name="dueDate" value={e.dueDate ?? ""} />
                          <Input name="name" aria-label="Name" defaultValue={e.name} maxLength={100} required />
                          <Input name="description" aria-label="Description" defaultValue={e.description ?? ""} maxLength={1000} required />
                          {e.userId ? <input type="hidden" name="userId" value={e.userId} /> : owner}
                          <Button type="submit" disabled={!e.userId && !users.length}>Save</Button>
                        </form>
                      </DialogContent>
                    </Dialog>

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