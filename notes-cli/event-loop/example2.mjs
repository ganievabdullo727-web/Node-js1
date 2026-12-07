console.log("A");

async function start() {
  console.log("B");
  await Promise.resolve();
  console.log("C");
}
start();
console.log("D");
setTimeout(() => console.log("E"), 0);