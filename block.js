
//Part1: Core Modules 
// 1)

const fs = require('fs');
const filePath = './big.txt';

const readableStream = fs.createReadStream(filePath, {
  encoding: 'utf8',   
  highWaterMark: 64   
});

readableStream.on('data', (chunk) => {
  console.log('Chunk received:');
  console.log(chunk);
  });

// 2)

const sourceFile = './source.txt';
const destFile = './dest.txt';

const readableStream2 = fs.createReadStream(sourceFile);
const writableStream = fs.createWriteStream(destFile);

readableStream.pipe(writableStream);

writableStream.on('finish', () => {
  console.log('File copied using streams.');
});

readableStream.on('error', (err) => {
  console.error('Read error:', err.message);
});

writableStream.on('error', (err) => {
  console.error('Write error:', err.message);
});

// 3)

const fs = require('fs');
const zlib = require('zlib');
const { pipeline } = require('stream');

const inputFile = './data.txt';
const outputFile = './data.txt.gz';

const readableStream3 = fs.createReadStream(inputFile);
const gzip = zlib.createGzip();
const writableStream3 = fs.createWriteStream(outputFile);

pipeline(
  readableStream3,
  gzip,
  writableStream3,
  (err) => {
    if (err) {
      console.error('Pipeline failed:', err.message);
    } else {
      console.log('File compressed successfully.');
    }
  }
);

// Part2: Simple CRUD Operations Using HTTP

// 1) 

const express = require('express');
const fs = require('fs');
const app = express();

app.use(express.json());

const filePath1 = './users.json';

app.post('/user', (req, res) => {
  const newUser = req.body;

fs.readFile(filePath1, 'utf8', (err, data) => {
    if (err) {
      return res.status(500).json({ message: 'Error reading file' });
    }

    let users = [];

    try {
      users = JSON.parse(data);
    } catch {
      users = [];
    }


    const exists = users.find(user => user.email === newUser.email);

    if (exists) {
      return res.json({ message: 'Email already exists.' });
    }

    
    users.push(newUser);

    
    fs.writeFile(filePath1, JSON.stringify(users, null, 2), (err) => {
      if (err) {
        return res.status(500).json({ message: 'Error writing file' });
      }

      res.json({ message: 'User added successfully.' });
    });
  });
});

app.listen(3000, () => {
  console.log('Server running on port 3000');
});

// 2)

const express = require('express');
const fs = require('fs');
const app1 = express();

app.use(express.json());

const DATA_FILE = './users.json';

app.patch('/user/:id', (req, res) => {
    const userId = parseInt(req.params.id);
    const updates = req.body; 

    fs.readFile(DATA_FILE, 'utf8', (err, data) => {
        if (err) return res.status(500).json({ message: "Error reading data" });

        let users = JSON.parse(data);
        const userIndex = users.findIndex(u => u.id === userId);

        if (userIndex === -1) {
            return res.status(404).json({ message: "User ID not found." });
        }

        users[userIndex] = { ...users[userIndex], ...updates };

    
        fs.writeFile(DATA_FILE, JSON.stringify(users, null, 2), (err) => {
            if (err) return res.status(500).json({ message: "Error saving data" });

        
            const field = Object.keys(updates)[0] || "data";
            res.json({ message: `User ${field} updated successfully.` });
        });
    });
});

app.listen(3000, () => console.log('Server running on port 3000'));

// 3)

// DELETE /user/:id
app.delete('/user/:id', (req, res) => {
    const userId = parseInt(req.params.id);

    fs.readFile(DATA_FILE, 'utf8', (err, data) => {
        if (err) return res.status(500).json({ message: "Error reading data" });

        let users = JSON.parse(data);
        
        const userExists = users.some(u => u.id === userId);

        if (!userExists) {
            return res.status(404).json({ message: "User ID not found." });
        }

        const updatedUsers = users.filter(u => u.id !== userId);

        fs.writeFile(DATA_FILE, JSON.stringify(updatedUsers, null, 2), (err) => {
            if (err) return res.status(500).json({ message: "Error saving data" });

            res.json({ message: "User deleted successfully." });
        });
    });
});

//4)

// GET /user
app.get('/user', (req, res) => {
    fs.readFile(DATA_FILE, 'utf8', (err, data) => {
        if (err) {
            return res.status(500).json({ message: "Error reading data" });
        }

        const users = JSON.parse(data);

        res.json(users);
    });
});

//5)

app.get('/user/:id', (req, res) => {
    const userId = parseInt(req.params.id);

    fs.readFile(DATA_FILE, 'utf8', (err, data) => {
        if (err) return res.status(500).json({ message: "Error reading data" });

        const users = JSON.parse(data);
        
        const user = users.find(u => u.id === userId);

        if (user) {
            res.json(user);
        } else {
            res.status(404).json({ message: "User not found." });
        }
    });
});
//Part3: Node Internals

/*

1)  The Node.js Event Loop is the mechanism that allows Node.js to perform
non-blocking (asynchronous) operations using a single thread.

2) Libuv is a C library that provides Node.js with its core ability to
handle asynchronous, non-blocking operations like file system access, networking
and concurrency.

3) Node.js handles asynchronous operations using a combination
of V8 (JavaScript engine), Libuv, the Event Loop, and internal queues.

4) 1. Call Stack:
The Call Stack is where synchronous JavaScript code is executed.
2. Event Queue:
The Event Queue stores callbacks of completed asynchronous operations.
3. Event Loop:
The Event Loop is the controller that connects everything.

5) The Node.js Thread Pool is a group of worker
threads (managed by Libuv) used to handle blocking or heavy tasks asynchronously,
so the main thread (Event Loop) stays fast and non-blocking.

How to set the pool thread size:

process.env.UV_THREADPOOL_SIZE = 8;
const size = require('size'); 

6)Node.js handles blocking and non-blocking code by combining a 
single-threaded execution model with asynchronous APIs powered by Libuv
and the Event Loop.
*/