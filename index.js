// 1. Use a readable stream to read a file in chunks and log each chunk. (0.5 Grade)
// • Input Example: "./big.txt"
// • Output Example: log each chunk
/*
import { createReadStream, createWriteStream } from "fs";
const readStream = createReadStream("big.txt", {
  encoding: "utf-8",
});

readStream.on("open", () => {
  console.log("open");
});

readStream.on("ready", () => {
  console.log("ready");
});
readStream.on("data", (chunk) => {
  console.log(chunk);
});

readStream.on("end", () => {
  console.log("End");
});
readStream.on("close", () => {
  console.log("Close");
});

*/

// 2. Use readable and writable streams to copy content from one file to another. (0.5 Grade)
// • Input Example: "./source.txt", "./dest.txt"
// • Output Example: File copied using streams
/*
const read = createReadStream("source.txt", {
  encoding: "utf-8",
});
const writeStream = createWriteStream("dest.txt", {
  encoding: "utf-8",
});
read.on("data", (chunk) => {
  writeStream.write(chunk);
});

read.on("end", () => {
  writeStream.end();
  console.log("File copied using streams");
});
*/
// 3. Create a pipeline that reads a file, compresses it, and writes it to another file. (0.5 Grade)
// • Input Example: "./data.txt", "./data.txt.gz"
/*
import fs from "fs";
import zlib from "zlib";
import { pipeline } from "stream";

const rStream = fs.createReadStream("./data.txt");
const gzip = zlib.createGzip();
const wStream = fs.createWriteStream("./data.txt.gz");
pipeline(rStream, gzip, wStream, (err) => {
  console.log(err);
});
*/
// Part2: Simple CRUD Operations Using HTTP ( 5.5 Grades):
// For allthe following APIs, you must use the fs module to read and write data from a JSON file (e.g., users.json).
// Do not store or manage data using arrays (0.5 Grades).
// 1. Create an API that adds a new user to your users stored in a JSON file. (ensure that the email of the new user doesn’t exist before) (1 Grade)
// o URL: POST /user

import http from "http";
import fs from "fs/promises";

const rf = async () => {
  const data = await fs.readFile("./user.json", "utf-8");
  return JSON.parse(data || "[]");
};

const wf = async (data) => {
  await fs.writeFile("./user.json", JSON.stringify(data, null, 2));
};

const ensureIds = (users) => {
  return users.map((u, i) => ({
    id: u.id ?? i + 1,
    ...u,
  }));
};

http
  .createServer(async (req, res) => {
    const url = req.url;
    const method = req.method;

    let users = await rf();
    users = ensureIds(users);
    await wf(users);
    // 5. Create an API that gets User by ID. (1 Grade)
    // o URL: GET /user/:id
    // o Output:
    //* GET all users
    if (url === "/user" && method === "GET") {
      res.write(JSON.stringify(users));
      return res.end();
    }

    //     1. Create an API that adds a new user to your users stored in a JSON file. (ensure that the email of the new user doesn’t exist before) (1 Grade)
    // o URL: POST /user
    //* POST create user
    else if (url === "/user" && method === "POST") {
      let data = "";
      req.on("data", (chunk) => (data += chunk));

      req.on("end", async () => {
        const body = JSON.parse(data);
        const { name, age, email } = data;

        const exists = users.find((u) => u.email === email);

        if (exists) {
          res.write(JSON.stringify({ message: "Email already exists." }));
          return res.end();
        }

        const newUser = {
          id: users.length ? users[users.length - 1].id + 1 : 1,
          name,
          age,
          email,
        };

        users.push(newUser);
        await wf(users);

        res.write(JSON.stringify({ message: "User added successfully." }));
        return res.end();
      });
    }

    //     5. Create an API that gets User by ID. (1 Grade)
    // o URL: GET /user/:id
    // o Output:
    //* GET user by id
    else if (url.startsWith("/user/") && method === "GET") {
      const id = parseInt(url.split("/")[2]);

      const user = users.find((u) => u.id === id);

      if (!user) {
        res.write(JSON.stringify({ message: "User not found." }));
      } else {
        res.write(JSON.stringify(user));
      }
      return res.end();
    }

    //     3. Create an API that deletes a User by ID. The user id should be retrieved from the URL (1 Grade)
    // Note: Remember to delete the user from the file
    // o URL: DELETE /user/id
    //* DELETE user
    else if (url.startsWith("/user/") && method === "DELETE") {
      const id = parseInt(url.split("/")[2]);

      const index = users.findIndex((u) => u.id === id);

      if (index === -1) {
        res.write(JSON.stringify({ message: "User ID not found." }));
      } else {
        users.splice(index, 1);
        await wf(users);
        res.write(JSON.stringify({ message: "User deleted successfully." }));
      }
      return res.end();
    }

    // 2. Create an API that updates an existing user's name, age, or email by their ID. The user ID should be retrieved from the URL (1 Grade)
    // Note: Remember to update the corresponding values in the JSON file
    // o URL: PATCH /user/id
    // * PATCH update user
    else if (url.startsWith("/user/") && method === "PATCH") {
      const id = parseInt(url.split("/")[2]);
      let data = "";

      req.on("data", (chunk) => (data += chunk));

      req.on("end", async () => {
        const body = JSON.parse(data);

        const index = users.findIndex((u) => u.id === id);

        if (index === -1) {
          res.write(JSON.stringify({ message: "User ID not found." }));
        } else {
          users[index] = { ...users[index], ...body };
          await wf(users);
          res.write(JSON.stringify({ message: "User updated successfully." }));
        }
        res.end();
      });
    }
    //* not found
    else {
      res.write(JSON.stringify({ message: "Route not found" }));
      res.end();
    }
  })
  .listen(4000, () => {
    console.log("Server running on port 4000");
  });

// 1. What is the Node.js Event Loop? (0.5 Grade)

/* Soultion
//The Node.js Event Loop is a core mechanism that allows Node.js to handle many operations efficiently using a single thread.

//The event loop continuously checks for tasks and executes them in a non-blocking way. This allows Node.js to perform asynchronous operations (like reading files, handling network requests, or database queries) without waiting for each one to finish before starting the next.
*/

// 2. What is Libuv and What Role Does It Play in Node.js? (0.5 Grade)

/* Soultion
// Libuv is a C-based library that provides the asynchronous I/O and event-driven functionality used internally by Node.js.
 // Libuv acts as the engine behind the scenes that makes Node.js non-blocking and efficient. It handles:
File system operations
Network I/O (TCP/UDP)
Timers and scheduling
Thread pool management
 */

// 3. How Does Node.js Handle Asynchronous Operations Under the Hood? (0.5 Grade)

/* Soultion
 //Under the hood, Node.js handles asynchronous operations using a combination of the event loop, callback queues, and Libuv.
 // 1.Task is initiated
Example: reading a file, making an API call, or querying a database.
 // 2. Delegation to Libuv / system APIs
Node.js delegates the task to Libuv or the OS.
If it’s I/O (like file or network), Libuv handles it asynchronously.
If it’s CPU-heavy or doesn’t have native async support, Libuv uses a thread pool.
 // 3. Non-blocking execution
The main thread does not wait.
It continues executing other JavaScript code. 
*/

// 4. What is the Difference Between the Call Stack, Event Queue, and Event Loop in Node.js? (0.5 Grade)
/* Soultion
1. Call Stack
 // A stack data structure that keeps track of function execution.
 // When a function is called, it’s pushed onto the stack; when it finishes, it’s popped off.
 // Executes code synchronously (one thing at a time).

  2. Event Queue (Callback Queue)
 // A queue that stores callbacks from completed asynchronous operations (e.g., timers, I/O).
 // Tasks wait here until the call stack is free.

 3. Event Loop
 // A mechanism that continuously checks:
 // If the call stack is empty
 // If there are tasks in the event queue
 // When the stack is empty, it pushes the next task from the queue to the stack.
*/

// 5. What is the Node.js Thread Pool and How to Set the Thread Pool Size? (0.5 Grade)
/* Soultion
 // In Node.js, the thread pool is a group of worker threads managed by Libuv to handle tasks that cannot be executed asynchronously by the operating system alone.

  // It is a set of background threads (default: 4 threads).
 // Used for blocking or CPU-intensive tasks, such as:
 // File system operations (e.g., fs.readFile)
 // DNS lookups
 // Compression (zlib)
 // Cryptography (e.g., hashing)
*/

// 6. How Does Node.js Handle Blocking and Non-Blocking Code Execution? (0.5 Grade)
/* Soultion  
 // In Node.js, code execution is designed to be non-blocking by default, but it can also perform blocking operations when needed. The difference lies in how tasks affect the main thread.
 // Non-Blocking Execution (Asynchronous)
 // Tasks are executed without stopping the main thread.
 // Heavy or slow operations are delegated to Libuv or the OS.
 // Once completed, their callbacks/promises are handled by the event loop.
*/
