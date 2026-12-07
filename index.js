// import fs from "node:fs";

// const data = fs.readFileSync("text.txt", "utf8");

// console.log(data);



// import fs from "node:fs";

// console.log("Start");

// const data = fs.readFileSync("text.txt", "utf8");

// console.log(data);

// console.log("End");




import fs from "node:fs";

console.log("Start");

fs.readFile("text.txt", "utf8", (err, data) => {
  console.log(data);
});

console.log("End");